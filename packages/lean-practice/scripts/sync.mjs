import { createHash } from 'node:crypto';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = new URL('../', import.meta.url);
const rootPath = fileURLToPath(root);
const lock = JSON.parse(await readFile(new URL('../sources.lock.json', import.meta.url), 'utf8'));
const base = (source) => source.repository.replace(/\.git$/, '') + `/raw/${source.commit}/`;
const hashBlob = (bytes) => createHash('sha1').update(`blob ${bytes.length}\0`).update(bytes).digest('hex');

for (const source of lock.sources) {
  const pinned = source.files ?? [{ path: source.path, blob: source.blob }];
  const files = [...pinned.map((item) => [item.path, item.blob, 'blob']), [source.licensePath, null, 'license']];
  if (source.toolchain) files.push([source.toolchain.path, source.toolchain.sha1, 'toolchain']);
  for (const [path, expected, key] of files) {
    const url = base(source) + path;
    const response = await fetch(url, { redirect: 'follow' });
    if (!response.ok) throw new Error(`${source.id}: GET ${url}: HTTP ${response.status}`);
    const bytes = Buffer.from(await response.arrayBuffer());
    if (key === 'blob' && hashBlob(bytes) !== expected) throw new Error(`${source.id}: Git blob mismatch for ${path}`);
    if (key === 'toolchain' && createHash('sha1').update(bytes).digest('hex') !== expected) throw new Error(`${source.id}: toolchain SHA-1 mismatch`);
    const storedPath = key === 'blob' && source.files ? path : path.split('/').at(-1);
    const destination = join(rootPath, key === 'license' ? 'licenses' : 'vendor', source.id, storedPath);
    await mkdir(dirname(destination), { recursive: true });
    await writeFile(destination, bytes);
  }
}
console.log(`Synced and verified ${lock.sources.length} pinned sources.`);
