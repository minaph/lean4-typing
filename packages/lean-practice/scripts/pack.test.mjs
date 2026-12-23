import test from 'node:test';
import assert from 'node:assert/strict';
import { cp, mkdtemp, readFile, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';
import { createHash } from 'node:crypto';
import { generatePack } from './pack.mjs';
import { split } from '../src/domain/units.mjs';
import { createDict } from '../src/domain/aliases.mjs';
import { newRun, reduce } from '../src/domain/run.mjs';
const packageRoot = new URL('../', import.meta.url);
async function withFixture(change, fn) {
  const dir = await mkdtemp(join(tmpdir(), 'lean-pack-test-'));
  try {
    await cp(new URL('sources.lock.json', packageRoot), join(dir, 'sources.lock.json'));
    await cp(new URL('selections.json', packageRoot), join(dir, 'selections.json'));
    await cp(new URL('vendor', packageRoot), join(dir, 'vendor'), { recursive: true });
    const selections = JSON.parse(await readFile(join(dir, 'selections.json'), 'utf8'));
    const lock = JSON.parse(await readFile(join(dir, 'sources.lock.json'), 'utf8'));
    await change({ selections, lock, dir });
    await writeFile(join(dir, 'selections.json'), JSON.stringify(selections));
    await writeFile(join(dir, 'sources.lock.json'), JSON.stringify(lock));
    await fn(pathToFileURL(`${dir}/`));
  } finally { await rm(dir, { recursive: true, force: true }); }
}

test('packs 100 complete authentic declarations across distinct pinned mathlib files', async () => {
  const pack = await generatePack();
  const selections = JSON.parse(await readFile(new URL('selections.json', packageRoot), 'utf8')).lessons;
  assert.deepEqual(Object.keys(pack).sort(), ['aliases', 'dictCommit', 'lessons', 'schema']);
  assert.equal(pack.schema, 1);
  assert.equal(pack.dictCommit, 'ae9dcd79a37a21bcda32ed8994532e06ce1253c9');
  assert.equal(pack.lessons.length, 100);
  const byId = new Map(pack.lessons.map(lesson => [lesson.id, lesson]));
  const math063 = byId.get('math-063');
  assert.equal(math063.origin.path, 'Mathlib/Probability/Distributions/SetBernoulli.lean');
  assert.deepEqual([math063.origin.first, math063.origin.last], [67, 68]);
  const math064 = byId.get('math-064');
  assert.equal(math064.title, 'example Semiring.toNatAlgebra');
  assert.equal(math064.origin.path, 'Mathlib/LinearAlgebra/Complex/Module.lean');
  assert.deepEqual([math064.origin.first, math064.origin.last], [113, 114]);
  assert.ok(pack.lessons.every(lesson => /^[a-z0-9][a-z0-9-]*$/.test(lesson.id) && !('units' in lesson) && /^[a-f0-9]{64}$/.test(lesson.sha256)));
  assert.equal(new Set(pack.lessons.map(({ origin }) => origin.path)).size, 100);
  assert.ok(pack.lessons.filter(({ text }) => text.includes('\n')).length >= 30);
  const declarationKinds = pack.lessons.map(({ text }) => text.split('\n').find(line => /^(?:@\[[^\n]*\]\s*)?(?:(?:protected|private|noncomputable|unsafe|opaque|partial)\s+)*(?:theorem|lemma|example|def|inductive|structure|class)\b/.test(line))?.match(/(?:theorem|lemma|example|def|inductive|structure|class)\b/)?.[0]).reduce((counts, kind) => (counts[kind] = (counts[kind] ?? 0) + 1, counts), {});
  assert.deepEqual(declarationKinds, { lemma: 44, theorem: 42, def: 11, inductive: 2, example: 1 });
  assert.ok(pack.lessons.some(({ text }) => text.startsWith('inductive ')));
  assert.ok(pack.lessons.some(({ title }) => title.startsWith('example ')));
  assert.ok(pack.lessons.every(({ origin }) => origin.kind === 'mathlib' && origin.commit === '788cec44311d33059c33a64c5c1f032cd6768c64' && /^[a-f0-9]{40}$/.test(origin.blob)));
  for (let i = 0; i < pack.lessons.length; i++) {
    const lesson = pack.lessons[i], source = selections.find(({ id }) => id === lesson.id);
    assert.ok(source);
    const raw = await readFile(new URL(`vendor/mathlib4-basic/${source.path}`, packageRoot), 'utf8');
    const text = raw.replace(/\r\n/g, '\n').split('\n').slice(source.first - 1, source.last).join('\n');
    assert.equal(lesson.text, text, lesson.id);
    assert.equal(lesson.sha256, source.sha256, lesson.id);
    assert.equal(createHash('sha256').update(text).digest('hex'), source.sha256);
  }
});

test('rejects empty corpus, bad ranges, duplicate IDs and changed excerpt hashes', async () => {
  await withFixture(({ selections }) => { selections.lessons = []; }, async base => assert.rejects(generatePack({ base }), /Corpus has no lessons/));
  await withFixture(({ selections }) => { selections.lessons[0].first = 0; }, async base => assert.rejects(generatePack({ base }), /invalid line range/));
  await withFixture(({ selections }) => { selections.lessons[1].id = selections.lessons[0].id; }, async base => assert.rejects(generatePack({ base }), /Duplicate or empty lesson id/));
  await withFixture(({ selections }) => { selections.lessons[0].sha256 = '0'.repeat(64); }, async base => assert.rejects(generatePack({ base }), /text SHA-256 mismatch/));
  await withFixture(async ({ dir }) => {
    const selections = JSON.parse(await readFile(join(dir, 'selections.json'), 'utf8')).lessons;
    const path = selections[0].path;
    await writeFile(join(dir, 'vendor/mathlib4-basic', path), 'tampered');
  }, async base => assert.rejects(generatePack({ base }), /Git blob mismatch/));
});

test('normalizes CRLF excerpts before applying their text SHA-256', async () => {
  await withFixture(async ({ selections, lock, dir }) => {
    const sourcePath = selections.lessons[0].path;
    const vendor = join(dir, 'vendor/mathlib4-basic', sourcePath);
    const bytes = await readFile(vendor);
    const crlf = Buffer.from(bytes.toString('utf8').replace(/\r?\n/g, '\r\n'));
    await writeFile(vendor, crlf);
    const source = lock.sources.find(({ id }) => id === 'mathlib4-basic');
    const pinned = source.files.find(({ path }) => path === sourcePath);
    pinned.blob = createHash('sha1').update(`blob ${crlf.length}\0`).update(crlf).digest('hex');
    if (source.path === sourcePath) source.blob = pinned.blob;
  }, async base => {
    const pack = await generatePack({ base });
    assert.equal(pack.lessons.length, 100);
  const byId = new Map(pack.lessons.map(lesson => [lesson.id, lesson]));
  const math063 = byId.get('math-063');
  assert.equal(math063.origin.path, 'Mathlib/Probability/Distributions/SetBernoulli.lean');
  assert.deepEqual([math063.origin.first, math063.origin.last], [67, 68]);
  const math064 = byId.get('math-064');
  assert.equal(math064.title, 'example Semiring.toNatAlgebra');
  assert.equal(math064.origin.path, 'Mathlib/LinearAlgebra/Complex/Module.lean');
  assert.deepEqual([math064.origin.first, math064.origin.last], [113, 114]);
  });
});


test('replays every declaration through the reducer from its original text', async () => {
  const pack = await generatePack();
  const dict = createDict(pack.aliases);
  const input = pack.lessons.map(lesson => {
    const units = split(lesson.text), keys = [];
    for (let i = 0; i < units.length;) {
      const unit = units[i];
      if (unit === '\n') {
        keys.push('Enter'); i++;
        while (i < units.length && units[i] === ' ') i++;
      } else if (/^[\x20-\x7e]$/.test(unit)) {
        keys.push(unit); i++;
      } else {
        const name = dict.names(unit)[0];
        assert.ok(name, `${lesson.id}: no input name for ${unit}`);
        keys.push(...name, 'Enter'); i++;
      }
    }
    return { lesson, units, keys };
  });
  assert.equal(input.reduce((sum, item) => sum + item.keys.length, 0), 12_596);
  for (const { lesson, units, keys } of input) {
    let run = newRun(1, lesson.id, 'pack-test'), now = 0;
    for (const key of keys) run = reduce(run, { type: 'KEY', key, generation: 1 }, ++now, units, dict);
    assert.equal(run.phase, 'done', `${lesson.id}: did not complete`);
    assert.equal(run.bad, 0, `${lesson.id}: incorrect keystrokes`);
    assert.equal(run.i, units.length, `${lesson.id}: cursor position`);
  }
});
