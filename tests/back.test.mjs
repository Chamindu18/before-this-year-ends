import test from 'node:test';
import assert from 'node:assert/strict';
import {createStory} from '../src/story/StoryEngine.ts';
import {scenes} from '../src/story/scenes.ts';

test('back visits one scene at a time and stops at the globe', () => {
  let time = 0;
  const seen = [];
  const story = createStory(scenes, (scene, back) => seen.push([scene.id,back]), () => time);
  story.configure(false,true);
  for (let i=1;i<scenes.length;i++) { time += 500; story.advance(); }
  for (let i=scenes.length-2;i>=0;i--) {
    time += 500;
    story.back();
    story.back();
    assert.deepEqual(seen.at(-1),[scenes[i].id,true]);
  }
  assert.equal(seen.length,scenes.length*2-1);
  story.advance();
  assert.deepEqual(seen.at(-1),['title',false]);
  story.dispose();
});
test('back respects pause and cancels a pending finale deadline', t => {
  t.mock.timers.enable({apis:['setTimeout','Date']});
  const seen=[];
  const story=createStory(scenes.slice(-5),s=>seen.push(s.id),()=>Date.now());
  story.advance();
  t.mock.timers.tick(500);
  story.configure(true,false);
  story.back();
  assert.deepEqual(seen,['lanterns','heart']);
  story.configure(false,false);
  story.back();
  t.mock.timers.tick(60000);
  assert.deepEqual(seen,['lanterns','heart','lanterns']);
  story.dispose();
});
