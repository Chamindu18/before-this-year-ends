import {test} from 'node:test';
import assert from 'node:assert/strict';
import {nodes,together} from '../src/story/skyMap.ts';

test('relationship clock uses Sri Lankan midnight through year changes',()=>{
  assert.equal(together(Date.parse('2026-02-28T18:30:00Z')),'0 days  ·  00:00:00');
  assert.equal(together(Date.parse('2026-03-01T18:30:01Z')),'1 day  ·  00:00:01');
  assert.equal(together(Date.parse('2026-12-31T18:30:00Z')),'306 days  ·  00:00:00');
});
test('17 memory centres leave room for individual touch targets',()=>{
  assert.equal(nodes.length,17);
  assert.deepEqual(nodes[16],[50,50]);
  for (const [i,[x,y]] of nodes.entries()) {
    for (const [a,b] of nodes.slice(i+1)) assert.ok(Math.hypot(x-a,y-b)>15);
  }
});
