import test from 'node:test';
import assert from 'node:assert/strict';
import { selectInitialIndex, selectNextIndex } from './app.mjs';

const at = value => () => value;

test('initial lesson selection is uniform by array index and handles an empty pack', () => {
  const lessons = [{ id: 'a' }, { id: 'b' }, { id: 'c' }];
  assert.equal(selectInitialIndex(lessons, at(0)), 0);
  assert.equal(selectInitialIndex(lessons, at(0.66)), 1);
  assert.equal(selectInitialIndex(lessons, at(0.999)), 2);
  assert.equal(selectInitialIndex([], at(0)), -1);
});

test('next lesson prefers a different origin path, then falls back to a different lesson', () => {
  const lessons = [
    { id: 'a1', origin: { path: 'A.lean' } },
    { id: 'a2', origin: { path: 'A.lean' } },
    { id: 'b', origin: { path: 'B.lean' } },
    { id: 'c', origin: { path: 'C.lean' } },
  ];
  assert.equal(selectNextIndex(lessons, 0, at(0)), 2);
  assert.equal(selectNextIndex(lessons, 0, at(0.999)), 3);
  assert.equal(selectNextIndex([lessons[0], lessons[1]], 0, at(0)), 1);
  assert.equal(selectNextIndex([lessons[0]], 0, at(0)), 0);
  assert.equal(selectNextIndex([], 0, at(0)), -1);
});
