import test from 'node:test';
import assert from 'node:assert/strict';
import { split, validateText } from './units.mjs';
import { createDict, filterAliases } from './aliases.mjs';
import { newRun, reduce } from './run.mjs';

const dict = createDict([['all', '∀'], ['N', 'ℕ'], ['Nat', 'ℕ'], ['le', '≤']]);

test('splits graphemes and validates printable text plus mapped symbols', () => {
  assert.deepEqual(split('a∀\n'), ['a', '∀', '\n']);
  assert.deepEqual(validateText('x', '∀ n', [['all', '∀']]), ['∀', ' ', 'n']);
  assert.throws(() => validateText('bad', 'x∀', []), /bad: invalid text/);
  assert.throws(() => validateText('empty', ''), /expected 1–600/);
  assert.equal(validateText('max', 'x'.repeat(600), []).length, 600);
  assert.throws(() => validateText('over', 'x'.repeat(601), []), /expected 1–600/);
});

test('filters aliases and exposes prefixed names and exact matches', () => {
  assert.deepEqual(filterAliases({ all: '∀', bad: 'ab', space: ' ' }), [['all', '∀']]);
  assert.deepEqual(dict.names('ℕ'), ['\\N', '\\Nat']);
  assert.deepEqual(dict.candidates('∀', '\\a'), ['\\all']);
  assert.equal(dict.isExact('∀', '\\all'), true);
});

test('run records aliases, confirmation, pause, resume and generation isolation', () => {
  const units = ['∀', ' '];
  let run = newRun(2, 'x', 'hash');
  run = reduce(run, { type: 'KEY', key: '\\', generation: 2 }, 10, units, dict);
  run = reduce(run, { type: 'KEY', key: 'a', generation: 2 }, 11, units, dict);
  run = reduce(run, { type: 'KEY', key: 'l', generation: 2 }, 12, units, dict);
  run = reduce(run, { type: 'KEY', key: 'l', generation: 2 }, 13, units, dict);
  run = reduce(run, { type: 'KEY', key: '\n', generation: 2 }, 14, units, dict);
  assert.equal(run.i, 1);
  assert.equal(run.correctIndex, 1);
  assert.equal(run.ok, 5);
  run = reduce(run, { type: 'PAUSE', generation: 2 }, 30, units, dict);
  assert.equal(run.activeMs, 20);
  assert.equal(reduce(run, { type: 'KEY', key: ' ', generation: 1 }, 31, units, dict), run);
  run = reduce(run, { type: 'RESUME', generation: 2 }, 40, units, dict);
  run = reduce(run, { type: 'KEY', key: ' ', generation: 2 }, 41, units, dict);
  assert.equal(run.phase, 'done');
  assert.equal(run.i, 2);
});

test('requires slash and supports E01 keyboard progression totals', () => {
  const units = split('∀ n : ℕ, n ≤ n');
  let run = newRun(1, 'drill', 'h');
  const press = (key, time) => { run = reduce(run, { type: 'KEY', key, generation: 1 }, time, units, dict); };
  for (const [i, key] of ['\\', 'a', 'l', 'l'].entries()) press(key, i + 1);
  press(' ', 5);
  for (const key of 'n : ') press(key, 6);
  for (const key of ['\\', 'N', '\n']) press(key, 10);
  for (const key of ', n ') press(key, 13);
  for (const key of ['\\', 'l', 'e']) press(key, 17);
  press(' ', 20);
  for (const key of 'n') press(key, 21);
  assert.equal(run.i, 14);
  assert.equal(run.ok, 21);
  assert.equal(run.bad, 0);
  assert.equal(run.phase, 'done');
});

test('wrong input advances the red cursor, remains wrong, and backspace restores progress', () => {
  const units = ['a', 'b', 'c'];
  let run = newRun(3, 'x', 'hash');
  const press = (key, time) => { run = reduce(run, { type: 'KEY', key, generation: 3 }, time, units, dict); };
  press('a', 1);
  press('x', 2);
  assert.deepEqual([run.i, run.correctIndex, run.bad], [2, 1, 1]);
  press('b', 3);
  assert.deepEqual([run.i, run.correctIndex, run.bad], [3, 1, 2]);
  assert.equal(run.phase, 'live');
  press('BS', 4);
  assert.deepEqual([run.i, run.correctIndex], [2, 1]);
  press('BS', 5);
  assert.deepEqual([run.i, run.correctIndex], [1, 1]);
  press('b', 6);
  press('c', 7);
  assert.deepEqual([run.i, run.correctIndex, run.bad, run.phase], [3, 3, 2, 'done']);
});

test('abbreviation typo advances red cursor while preserving pending prefix for recovery', () => {
  const units = ['∀'];
  let run = newRun(4, 'symbol', 'hash');
  const press = (key, time) => { run = reduce(run, { type: 'KEY', key, generation: 4 }, time, units, dict); };
  for (const [index, key] of ['\\', 'a', 'l'].entries()) press(key, index + 1);
  press('?', 4);
  assert.deepEqual([run.i, run.correctIndex, run.pending, run.bad], [1, 0, '\\al', 1]);
  press('BS', 5);
  assert.deepEqual([run.i, run.pending], [0, '\\al']);
  press('l', 6);
  press('\n', 7);
  assert.deepEqual([run.i, run.correctIndex, run.pending, run.phase], [1, 1, '', 'done']);
});

test('ports all six upstream cursor and backspace examples', () => {
  const replay = (text, keys) => {
    const units = split(text);
    let run = newRun(9, 'fixture', 'hash');
    keys.forEach((key, index) => { run = reduce(run, { type: 'KEY', key, generation: 9 }, index + 1, units, dict); });
    return { run, units };
  };
  const backspace = state => reduce(state.run, { type: 'KEY', key: 'BS', generation: 9 }, 99, state.units, dict);
  const symbol = ['\\', 'N', '\n'];
  const symbolAndLf = [...symbol, '\n'];

  let state = replay('a  b', ['a', ' ', 'x']);
  assert.deepEqual([state.run.i, state.run.correctIndex], [3, 2]);
  let run = backspace(state);
  assert.deepEqual([run.i, run.correctIndex], [0, 0]);

  state = replay('ℕ\n  x', [...symbol, 'z']);
  assert.deepEqual([state.run.i, state.run.correctIndex], [4, 1]);
  run = backspace(state);
  assert.deepEqual([run.i, run.correctIndex], [1, 1]);

  state = replay('ℕ\n  x', symbolAndLf);
  assert.deepEqual([state.run.i, state.run.correctIndex], [4, 4]);
  run = backspace(state);
  assert.deepEqual([run.i, run.correctIndex], [1, 1]);

  state = replay('ℕ\n x', symbolAndLf);
  assert.deepEqual([state.run.i, state.run.correctIndex], [3, 3]);
  run = backspace(state);
  assert.deepEqual([run.i, run.correctIndex], [2, 2]);

  state = replay('abc', ['a', 'x', 'c']);
  assert.deepEqual([state.run.i, state.run.correctIndex], [3, 1]);
  run = backspace(state);
  assert.deepEqual([run.i, run.correctIndex], [2, 1]);

  state = replay('ℕ\\n  x', [...symbol, '\\', 'n', ' ', ' ']);
  assert.deepEqual([state.run.i, state.run.correctIndex], [5, 5]);
  run = backspace(state);
  assert.deepEqual([run.i, run.correctIndex], [2, 2]);
});

test('wrong LF still skips its indentation and BS may cross the correct boundary', () => {
  const units = split('a\n  b');
  let run = newRun(10, 'lf', 'hash');
  const press = key => { run = reduce(run, { type: 'KEY', key, generation: 10 }, 1, units, dict); };
  press('a');
  press('x');
  assert.deepEqual([run.i, run.correctIndex], [4, 1]);
  press('BS');
  assert.deepEqual([run.i, run.correctIndex], [1, 1]);
});
