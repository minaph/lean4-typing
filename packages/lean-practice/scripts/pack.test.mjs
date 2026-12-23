import test from 'node:test';
import assert from 'node:assert/strict';
import { cp, mkdtemp, readFile, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';
import { createHash } from 'node:crypto';
import { generatePack } from './pack.mjs';
const packageRoot = new URL('../', import.meta.url);
async function withFixture(change, fn) {
  const dir = await mkdtemp(join(tmpdir(), 'lean-pack-test-'));
  try {
    await cp(new URL('sources.lock.json', packageRoot), join(dir, 'sources.lock.json'));
    await cp(new URL('selections.json', packageRoot), join(dir, 'selections.json'));
    await cp(new URL('vendor', packageRoot), join(dir, 'vendor'), { recursive: true });
    const selections = JSON.parse(await readFile(join(dir, 'selections.json'), 'utf8'));
    change(selections);
    await writeFile(join(dir, 'selections.json'), JSON.stringify(selections));
    await fn(pathToFileURL(`${dir}/`));
  } finally { await rm(dir, { recursive: true, force: true }); }
}

test('packs nine authentic pinned mathlib excerpts with line and blob provenance', async () => {
  const pack = await generatePack();
  assert.deepEqual(Object.keys(pack).sort(), ['aliases', 'dictCommit', 'lessons', 'schema']);
  assert.equal(pack.schema, 1);
  assert.equal(pack.dictCommit, 'ae9dcd79a37a21bcda32ed8994532e06ce1253c9');
  assert.ok(pack.lessons.every(({ id }) => /^[a-z0-9][a-z0-9-]*$/.test(id)));
  assert.deepEqual(pack.lessons.map(({ id }) => id), ['palindrome', 'reverse-eq', 'of-reverse-eq', 'append-reverse', 'even-examples', 'even-mul', 'is-square-sign-iff', 'fin2', 'insert-perm']);
  assert.deepEqual(pack.lessons.map(({ title }) => title), ['inductive Palindrome', 'theorem reverse_eq', 'theorem of_reverse_eq', 'theorem append_reverse', 'example · parity_simps', 'lemma even_mul', 'theorem isSquare_sign_iff', 'inductive Fin2', 'def insertPerm']);
  assert.ok(pack.lessons.every(lesson => !('units' in lesson) && /^[a-f0-9]{64}$/.test(lesson.sha256) && lesson.origin.kind === 'mathlib'));
  assert.ok(pack.lessons.find(({ id }) => id === 'palindrome').text.startsWith('inductive Palindrome'));
  assert.ok(pack.lessons.find(({ id }) => id === 'even-examples').text.startsWith('example (m n : ℤ)'));
  assert.ok(pack.lessons.find(({ id }) => id === 'fin2').text.startsWith('inductive Fin2'));
  assert.ok(pack.lessons.find(({ id }) => id === 'insert-perm').text.includes('match insertPerm i j with'));
  assert.ok(pack.lessons.every(({ origin }) => origin.commit === '788cec44311d33059c33a64c5c1f032cd6768c64' && origin.blob && origin.path.startsWith('Mathlib/')));
  assert.ok(pack.aliases.every(([name]) => !name.startsWith('\\')));
});

test('rejects empty lessons, bad ranges, duplicate IDs, text hashes, and tampered source', async () => {
  await withFixture(s => { s.lessons = []; }, async base => assert.rejects(generatePack({ base }), /Corpus has no lessons/));
  await withFixture(s => { s.lessons[0].first = 0; }, async base => assert.rejects(generatePack({ base }), /invalid line range/));
  await withFixture(s => { s.lessons[1].id = s.lessons[0].id; }, async base => assert.rejects(generatePack({ base }), /Duplicate or empty lesson id/));
  await withFixture(s => { s.lessons[0].sha256 = '0'.repeat(64); }, async base => assert.rejects(generatePack({ base }), /text SHA-256 mismatch/));
  await withFixture(() => {}, async base => {
    await writeFile(new URL('vendor/mathlib4-basic/Palindrome.lean', base), 'tampered');
    await assert.rejects(generatePack({ base }), /Git blob mismatch/);
  });
});

test('normalizes CRLF excerpts before applying their text SHA-256', async () => {
  await withFixture(() => {}, async base => {
    const vendor = new URL('vendor/mathlib4-basic/Palindrome.lean', base);
    const bytes = await readFile(vendor);
    const crlf = Buffer.from(bytes.toString('utf8').replace(/\r?\n/g, '\r\n'));
    await writeFile(vendor, crlf);
    const lockPath = new URL('sources.lock.json', base);
    const lock = JSON.parse(await readFile(lockPath, 'utf8'));
    const source = lock.sources.find(({ id }) => id === 'mathlib4-basic');
    const pinned = source.files.find(({ path }) => path.endsWith('/Palindrome.lean'));
    pinned.blob = createHash('sha1').update(`blob ${crlf.length}\0`).update(crlf).digest('hex');
    source.blob = pinned.blob;
    await writeFile(lockPath, JSON.stringify(lock));
    const pack = await generatePack({ base });
    assert.ok(pack.lessons[0].text.includes('\n  | nil : Palindrome []'));
    assert.equal(pack.lessons[0].sha256, '0d864db86e256eb72517e4290a81252ccaac10df4001472873defa73de8b89c7');
  });
});
