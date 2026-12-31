import test from 'node:test';
import assert from 'node:assert/strict';
import { createStory } from '../src/story/StoryEngine.ts';
import { scenes } from '../src/story/scenes.ts';

test('every scene before the finale waits for interaction, including after resume', t => {
  t.mock.timers.enable({ apis: ['setTimeout', 'Date'] });
  const seen = [];
  const story = createStory(scenes, s => seen.push(s.id), () => Date.now());
  const tick = ms => t.mock.timers.tick(ms);
  for (const scene of scenes) {
    if (scene.id === 'heart') break;
    assert.equal(scene.mode, 'tap', scene.id);
    tick(60000);
    story.configure(true, false);
    tick(60000);
    story.configure(false, false);
    tick(60000);
    assert.equal(story.progress(), null);
    assert.equal(seen.at(-1), scene.id);
    story.advance();
    story.advance();
  }
  assert.equal(seen.at(-1), 'heart');
  tick(2000);
  story.configure(true, false);
  tick(60000);
  story.configure(false, false);
  tick(6199);
  assert.equal(seen.at(-1), 'heart');
  tick(1);
  tick(19999);
  assert.equal(seen.at(-1), 'midnight');
  tick(1);
  assert.equal(seen.at(-1), 'portrait');
  tick(21999);
  assert.equal(seen.at(-1), 'portrait');
  tick(1);
  assert.equal(seen.at(-1), 'forever');
  tick(500);
  story.advance();
  assert.deepEqual(seen, [...scenes.map(s => s.id), 'welcome']);
  story.dispose();
});

test('reduced motion, rapid taps and disposal prevent unintended advances', t => {
  t.mock.timers.enable({ apis: ['setTimeout', 'Date'] });
  const seen = [];
  const story = createStory(scenes, s => seen.push(s.id), () => Date.now());
  story.configure(false, true);
  story.advance();
  story.advance();
  t.mock.timers.tick(10000);
  assert.deepEqual(seen, ['welcome', 'title']);
  story.advance();
  story.configure(false, false);
  story.dispose();
  t.mock.timers.tick(20000);
  assert.equal(seen.at(-1), 'meeting');
});

test('Next skips one timed scene and cancels its old deadline', t => {
  t.mock.timers.enable({ apis: ['setTimeout', 'Date'] });
  const seen = [];
  const story = createStory(scenes.slice(-4), s => seen.push(s.id), () => Date.now());
  story.advance();
  t.mock.timers.tick(1000);
  story.advance();
  story.advance();
  t.mock.timers.tick(7200);
  assert.deepEqual(seen, ['heart', 'midnight', 'portrait']);
  t.mock.timers.tick(14799);
  assert.equal(seen.at(-1), 'portrait');
  t.mock.timers.tick(1);
  assert.equal(seen.at(-1), 'forever');
  story.dispose();
});

test('continuation uses the scene clock, freezes on hold and clears at replay', t => {
  t.mock.timers.enable({apis:['setTimeout','Date']});
  const story = createStory([{id:'portrait',mode:'auto',ms:22000},{id:'forever',mode:'replay'}],()=>{},()=>Date.now());
  t.mock.timers.tick(11000);
  story.configure(true,false);
  t.mock.timers.tick(45000);
  assert.equal(story.progress().fraction,.5);
  story.configure(false,false);
  t.mock.timers.tick(11000);
  assert.equal(story.progress(),null);
  t.mock.timers.tick(500);
  story.advance();
  assert.equal(story.progress().fraction,0);
  story.configure(false,true);
  assert.equal(story.progress(),null);
  story.dispose();
});

test('immediate manual globe tap after replay works exactly once', () => {
  const seen = [];
  let now = 0;
  const story = createStory([scenes[0], scenes.at(-1)], s => seen.push(s.id), () => now);
  story.configure(false,true);
  story.advance();
  now += 500;
  story.advance();
  story.advance();
  story.advance();
  assert.deepEqual(seen,['welcome','forever','welcome','forever']);
  story.dispose();
});
