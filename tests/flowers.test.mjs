import test from 'node:test';
import assert from 'node:assert/strict';
import { noteDeck } from '../src/story/flowerNotes.ts';

test('each round includes 33 unique notes and one rare golden rose', () => {
  const deck = noteDeck();
  for (let round = 0; round < 2; round++) {
    const notes = new Set();
    let golden = 0;
    for (let i = 0; i < 33; i++) {
      const kind = deck.choose();
      if (kind === 'gold') {
        assert.ok(i >= 5);
        golden++;
      }
      const note = deck.take(kind);
      assert.ok(note);
      notes.add(note);
    }
    assert.equal(golden, 1);
    assert.equal(notes.size, 33);
  }
});

test('flowers drifting past do not spend messages', () => {
  const deck = noteDeck();
  for (let i = 0; i < 100; i++) assert.notEqual(deck.choose(), 'gold');
  for (let i = 0; i < 8; i++) assert.ok(deck.take('pink'));
  assert.equal(deck.take('pink'), undefined);
});
