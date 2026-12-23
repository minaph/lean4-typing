import test from 'node:test';
import assert from 'node:assert/strict';
import { createLoader } from './pack.mjs';

const sha = async value => Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256', value)), byte => byte.toString(16).padStart(2, '0')).join('');
const response = bytes => ({ ok: true, arrayBuffer: async () => bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength) });
async function fixture(id = 'natural') {
  const text = 'ℕ';
  const lessonHash = await sha(new TextEncoder().encode(text));
  const pack = { schema: 1, dictCommit: 'a'.repeat(40), aliases: [['N', 'ℕ']], lessons: [{ id, title: 'Natural', text, sha256: lessonHash, origin: { kind: 'local' } }] };
  const bytes = new TextEncoder().encode(JSON.stringify(pack));
  return { pack, bytes, hash: await sha(bytes) };
}

test('loads and validates a hashed pack from the relative pack URL', async t => {
  const originalFetch = globalThis.fetch;
  t.after(() => { globalThis.fetch = originalFetch; });
  const { pack, bytes, hash } = await fixture();
  let url;
  globalThis.fetch = async (input, options) => { url = input; assert.ok(options.signal); return response(bytes); };
  let loaded;
  const errors = [];
  await createLoader(hash, value => { loaded = value; }, message => errors.push(message))();
  assert.equal(url, `./packs/${hash}.json`);
  assert.deepEqual(errors, []);
  assert.deepEqual(loaded, pack);
  assert.deepEqual(errors, []);
});

test('rejects a pack whose bytes do not match the expected hash', async t => {
  const originalFetch = globalThis.fetch;
  t.after(() => { globalThis.fetch = originalFetch; });
  const { hash } = await fixture();
  globalThis.fetch = async () => response(new TextEncoder().encode('{}'));
  const errors = [];
  await createLoader(hash, () => assert.fail('must not publish invalid pack'), message => errors.push(message))();
  assert.match(errors[0], /ハッシュ/);
});

test('ignores late success and failure after timeout and permits only one retry', async t => {
  const originalFetch = globalThis.fetch;
  t.after(() => { globalThis.fetch = originalFetch; });
  const { pack, bytes, hash } = await fixture();
  const replies = [];
  let calls = 0;
  globalThis.fetch = () => new Promise((resolve, reject) => {
    calls++;
    replies.push({ resolve, reject });
  });
  const successes = [];
  const failures = [];
  const load = createLoader(hash, value => successes.push(value), message => failures.push(message));
  t.mock.timers.enable({ apis: ['setTimeout'] });
  const first = load();
  assert.equal(load(), first, 'duplicate request while loading is coalesced');
  t.mock.timers.tick(10_000);
  assert.equal(failures.length, 1);
  const retry = load();
  assert.equal(calls, 2);
  replies[1].resolve(response(bytes));
  await retry;
  replies[0].resolve(response(bytes));
  await first;
  assert.equal(successes.length, 1);
  assert.deepEqual(successes[0], pack);
  replies[0].reject(new Error('late failure'));
  assert.equal(failures.length, 1);
});

test('reports HTTP failures without publishing partial content', async t => {
  const originalFetch = globalThis.fetch;
  t.after(() => { globalThis.fetch = originalFetch; });
  const { hash } = await fixture();
  globalThis.fetch = async () => ({ ok: false, status: 404 });
  const failures = [];
  await createLoader(hash, () => assert.fail('must not publish'), message => failures.push(message))();
  assert.match(failures[0], /見つかりません/);
});

test('rejects an unknown schema even when the response hash is correct', async t => {
  const originalFetch = globalThis.fetch;
  t.after(() => { globalThis.fetch = originalFetch; });
  const { pack } = await fixture();
  const bytes = new TextEncoder().encode(JSON.stringify({ ...pack, schema: 2 }));
  const hash = await sha(bytes);
  globalThis.fetch = async () => response(bytes);
  const failures = [];
  await createLoader(hash, () => assert.fail('must not publish an unknown schema'), message => failures.push(message))();
  assert.match(failures[0], /未対応/);
});

test('gives Japanese guidance when WebCrypto is unavailable', async t => {
  const originalFetch = globalThis.fetch;
  const cryptoDescriptor = Object.getOwnPropertyDescriptor(globalThis, 'crypto');
  t.after(() => {
    globalThis.fetch = originalFetch;
    Object.defineProperty(globalThis, 'crypto', cryptoDescriptor);
  });
  const { hash } = await fixture();
  globalThis.fetch = async () => assert.fail('fetch must not run without WebCrypto');
  Object.defineProperty(globalThis, 'crypto', { configurable: true, value: undefined });
  const failures = [];
  await createLoader(hash, () => assert.fail('must not publish'), message => failures.push(message))();
  assert.match(failures[0], /対応ブラウザー/);
});

test('gives Japanese guidance when Intl.Segmenter is unavailable', async t => {
  const originalFetch = globalThis.fetch;
  const descriptor = Object.getOwnPropertyDescriptor(Intl, 'Segmenter');
  t.after(() => {
    globalThis.fetch = originalFetch;
    Object.defineProperty(Intl, 'Segmenter', descriptor);
  });
  const { bytes, hash } = await fixture();
  globalThis.fetch = async () => response(bytes);
  Object.defineProperty(Intl, 'Segmenter', { configurable: true, value: undefined });
  const failures = [];
  await createLoader(hash, () => assert.fail('must not publish'), message => failures.push(message))();
  assert.match(failures[0], /対応ブラウザー/);
});

test('reports offline network failures in Japanese', async t => {
  const originalFetch = globalThis.fetch;
  t.after(() => { globalThis.fetch = originalFetch; });
  const { hash } = await fixture();
  globalThis.fetch = async () => { throw new TypeError('Failed to fetch'); };
  const failures = [];
  await createLoader(hash, () => assert.fail('must not publish'), message => failures.push(message))();
  assert.match(failures[0], /通信に失敗しました/);
});

test('rejects lesson IDs that fail the production lowercase hyphen validator', async t => {
  const originalFetch = globalThis.fetch;
  t.after(() => { globalThis.fetch = originalFetch; });
  const { bytes, hash } = await fixture('reverse_eq');
  globalThis.fetch = async () => response(bytes);
  const errors = [];
  await createLoader(hash, () => assert.fail('must not publish an invalid ID'), message => errors.push(message))();
  assert.match(errors[0], /問題 ID が正しくありません/);
});
