import test from 'node:test';
import assert from 'node:assert/strict';
import { fireworks } from '../src/environment/Fireworks.ts';

test('tap bursts respect countdown, waterline and replay reset', () => {
  const events = [];
  const root = {dataset:{},classList:{toggle(){},remove(){}},
    style:{removeProperty(){},setProperty(){}},dispatchEvent:e=>events.push(e.detail)};
  const show = fireworks(root);
  show.enter(true);
  show.touch(.5,.4);
  assert.equal(events.length,0);
  show.update(6);
  events.length=0;
  show.touch(.5,.8);
  show.touch(.5,.3);
  assert.deepEqual(events,['boom']);
  show.enter(false);
  show.touch(.2,.2);
  assert.equal(events.length,1);
  assert.equal(show.mesh.geometry.drawRange.count,0);
  show.dispose();
});
