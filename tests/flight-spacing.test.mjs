import test from 'node:test';
import assert from 'node:assert/strict';
import {flowerCount, flowerPosition} from '../src/story/flowerFlight.ts';

for (const [w,h] of [[320,568],[384,688],[412,830],[844,390],[1366,768],[1920,920]]) {
  test('separate falling paths at '+w+'x'+h, () => {
    const count = flowerCount(w,h);
    const prev = [];
    for (let frame=0;frame<7200;frame++) {
      const points = [];
      for (let i=0;i<count;i++) {
        const p = flowerPosition(i,count,frame/720,w,h,1.25);
        const last = prev[i];
        if (last && last.lap === p.lap) assert.ok(p.y > last.y);
        if (last && last.lap !== p.lap) assert.ok(last.y > h && p.y < 0);
        for (const q of points) assert.ok(Math.abs(p.y-q.y) >= 135);
        points.push(p);
        prev[i]=p;
      }
    }
  });
}
