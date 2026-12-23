import { createHash } from 'node:crypto';
import { readFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { validateText } from '../src/domain/units.mjs';
import { filterAliases, createDict } from '../src/domain/aliases.mjs';
const sha256 = s => createHash('sha256').update(s, 'utf8').digest('hex');
const gitBlob = b => createHash('sha1').update(`blob ${b.length}\0`).update(b).digest('hex');
const sha1 = b => createHash('sha1').update(b).digest('hex');
const decoder = new TextDecoder('utf-8', { fatal: true });
export async function generatePack({ base = new URL('../', import.meta.url) } = {}) {
  const file = path => new URL(path, base);
  const [lock, selections] = await Promise.all([
    readFile(file('sources.lock.json'), 'utf8').then(JSON.parse), readFile(file('selections.json'), 'utf8').then(JSON.parse)
  ]);
  if (!Array.isArray(lock.sources) || !Array.isArray(selections.lessons)) throw new Error('Invalid corpus configuration');
  if (selections.lessons.length === 0) throw new Error('Corpus has no lessons');
  const sourceIds = new Set(), sourceFiles = new Map();
  for (const source of lock.sources) {
    if (!source.id || sourceIds.has(source.id)) throw new Error(`Duplicate or empty source id: ${source.id}`);
    sourceIds.add(source.id);
    const files = source.files ?? [{ path: source.path, blob: source.blob }];
    for (const pinned of files) {
      const key = `${source.id}:${pinned.path}`;
      if (sourceFiles.has(key)) throw new Error(`Duplicate source path: ${key}`);
      const bytes = await readFile(file(`vendor/${source.id}/${source.files ? pinned.path : pinned.path.split('/').at(-1)}`));
      if (gitBlob(bytes) !== pinned.blob) throw new Error(`${source.id}: Git blob mismatch for ${pinned.path}`);
      sourceFiles.set(key, { source, text: decoder.decode(bytes), blob: pinned.blob });
    }
    if (source.toolchain) {
      const b = await readFile(file(`vendor/${source.id}/${source.toolchain.path.split('/').at(-1)}`));
      if (sha1(b) !== source.toolchain.sha1) throw new Error(`${source.id}: toolchain hash mismatch`);
      const value = decoder.decode(b).trim();
      if (value !== source.toolchain.value) throw new Error(`${source.id}: toolchain version mismatch`);
      source.toolchain.value = value;
    }
  }
  const lessons = [], ids = new Set(), texts = new Set();
  for (const selection of selections.lessons) {
    if (!selection.id || ids.has(selection.id)) throw new Error(`Duplicate or empty lesson id: ${selection.id}`);
    const entry = sourceFiles.get(`${selection.source}:${selection.path}`);
    if (!entry) throw new Error(`${selection.id}: source lock mismatch`);
    if (!Number.isSafeInteger(selection.first) || !Number.isSafeInteger(selection.last) || selection.first < 1 || selection.last < selection.first) throw new Error(`${selection.id}: invalid line range`);
    const lines = entry.text.replace(/\r\n/g, '\n').split('\n');
    if (selection.last > lines.length) throw new Error(`${selection.id}: line range exceeds source`);
    const text = lines.slice(selection.first - 1, selection.last).join('\n');
    if (!text) throw new Error(`${selection.id}: empty text`);
    if (texts.has(text)) throw new Error(`${selection.id}: duplicate lesson text`);
    if (sha256(text) !== selection.sha256) throw new Error(`${selection.id}: text SHA-256 mismatch`);
    ids.add(selection.id); texts.add(text);
    lessons.push({ id: selection.id, title: selection.title, text, sha256: selection.sha256,
      origin: { kind: 'mathlib', commit: entry.source.commit, path: selection.path, first: selection.first, last: selection.last, blob: entry.blob, toolchain: entry.source.toolchain?.value } });
  }
  const dict = sourceFiles.get('lean4-unicode-input:lean4-unicode-input/src/abbreviations.json');
  if (!dict) throw new Error('Missing pinned abbreviation source');
  const allPairs = filterAliases(JSON.parse(dict.text)), seen = new Set();
  for (const [name] of allPairs) { if (seen.has(name)) throw new Error(`Duplicate alias key: ${name}`); seen.add(name); }
  const mapping = createDict(allPairs);
  for (const lesson of lessons) validateText(lesson.id, lesson.text, mapping);
  const used = new Set(lessons.flatMap(({ text }) => [...text]).filter(c => c.codePointAt(0) > 0x7f));
  return { schema: 1, dictCommit: dict.source.commit, lessons, aliases: allPairs.filter(([, unit]) => used.has(unit)) };
}
if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) process.stdout.write(JSON.stringify(await generatePack()));
