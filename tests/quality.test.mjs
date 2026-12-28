import test from 'node:test';
import assert from 'node:assert/strict';
import { createQuality } from '../src/core/quality.ts';

test('sustained load reduces quality in bounded steps and recovers slowly', () => {
  const quality = createQuality();
  for (let i = 0; i < 80; i++) quality.sample(50);
  assert.equal(quality.resolution, .84);
  for (let i = 0; i < 240; i++) quality.sample(50);
  assert.equal(quality.particles, .6);
  for (let i = 0; i < 599; i++) quality.sample(20);
  assert.equal(quality.particles, .6);
  quality.sample(20);
  assert.equal(quality.particles, .8);
  for (let i = 0; i < 600; i++) quality.sample(20);
  assert.equal(quality.resolution, 1);
});

test('one stall, a pause or a stable 30 fps does not trigger a downgrade', () => {
  const quality = createQuality();
  quality.sample(2000);
  for (let i = 0; i < 360; i++) quality.sample(1000 / 30);
  for (let i = 0; i < 40; i++) quality.sample(50);
  quality.reset();
  for (let i = 0; i < 40; i++) quality.sample(50);
  assert.equal(quality.resolution, 1);
});
