import test from 'node:test';
import assert from 'node:assert/strict';
import { bindInput } from './input.mjs';

test('bindInput normalizes owned keys and ignores modifiers and repeats', () => {
  const listeners = new Map();
  const element = { addEventListener: (name, fn, options) => { listeners.set(name, fn); options.signal.addEventListener('abort', () => listeners.delete(name), { once: true }); }, removeEventListener: name => listeners.delete(name) };
  const keys = [], ime = [];
  const abort = new AbortController();
  bindInput(element, key => keys.push(key), () => ime.push(true), abort.signal);
  const fire = props => {
    let prevented = false;
    listeners.get('keydown')({ preventDefault: () => { prevented = true; }, ctrlKey: false, metaKey: false, altKey: false, repeat: false, isComposing: false, keyCode: 0, ...props });
    return prevented;
  };
  assert.equal(fire({ key: 'Escape' }), true);
  assert.equal(fire({ key: 'Backspace' }), true);
  assert.equal(fire({ key: 'A' }), true);
  assert.equal(fire({ key: 'Tab' }), false);
  fire({ key: 'x', ctrlKey: true });
  fire({ key: 'あ' });
  fire({ key: '𝔽' });
  fire({ key: 'Enter' });
  fire({ key: '¥', code: 'IntlYen', shiftKey: true });
  fire({ key: 'x', repeat: true });
  fire({ key: 'Process', isComposing: true });
  assert.deepEqual(keys, ['Esc', 'BS', 'A', '\n']);
  assert.equal(ime.length, 4);
  abort.abort();
  assert.equal(listeners.has('keydown'), false);
});
