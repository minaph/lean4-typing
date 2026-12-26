import { createHash } from 'node:crypto';
import { cp, mkdir, readFile, readdir, rm, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const dist = path.join(root, 'dist');
const sha256 = (data) => createHash('sha256').update(data).digest('hex');

async function runtimeFiles(directory, prefix = '') {
  const entries = await readdir(directory, { withFileTypes: true });
  const files = [];
  for (const entry of entries.sort((a, b) => a.name.localeCompare(b.name, 'en'))) {
    if (/\.(?:test|spec)\.[cm]?js$/.test(entry.name) || entry.name === '__tests__') continue;
    const relative = prefix ? `${prefix}/${entry.name}` : entry.name;
    const absolute = path.join(directory, entry.name);
    if (entry.isDirectory()) files.push(...await runtimeFiles(absolute, relative));
    else if (entry.isFile() && entry.name.endsWith('.mjs')) files.push({ absolute, relative });
  }
  return files;
}

await rm(dist, { recursive: true, force: true });
await mkdir(path.join(dist, 'src'), { recursive: true });
await mkdir(path.join(dist, 'packs'), { recursive: true });

const { generatePack } = await import('./pack.mjs');
const pack = await generatePack();
const packBytes = Buffer.from(`${JSON.stringify(pack)}\n`, 'utf8');
const packHash = sha256(packBytes);
await writeFile(path.join(dist, 'packs', `${packHash}.json`), packBytes);

const sourceDir = path.join(root, 'src');
const files = await runtimeFiles(sourceDir);
if (!files.some(({ relative }) => relative === 'app.mjs')) {
  throw new Error('Runtime entry point src/app.mjs is missing');
}
const treeHash = createHash('sha256').update(`pack:${packHash}\0`);
for (const file of files) {
  const contents = await readFile(file.absolute);
  treeHash.update(file.relative).update('\0').update(contents).update('\0');
}
const runtimeHash = treeHash.digest('hex');
for (const file of files) {
  const outputName = file.relative === 'app.mjs' ? `app.${runtimeHash}.mjs` : file.relative;
  const outputPath = path.join(dist, 'src', runtimeHash, outputName);
  await mkdir(path.dirname(outputPath), { recursive: true });
  let contents = await readFile(file.absolute, 'utf8');
  if (file.relative === 'app.mjs') {
    if (!contents.includes('__PACK_HASH__')) throw new Error('src/app.mjs must contain __PACK_HASH__');
    contents = contents.replaceAll('__PACK_HASH__', packHash);
  }
  await writeFile(outputPath, contents);
}

const chart = await readFile(path.join(root, 'node_modules/chart.js/dist/chart.min.js'));
const chartFile = `chart.${sha256(chart)}.js`;
await writeFile(path.join(dist, chartFile), chart);
let html = await readFile(path.join(root, 'index.html'), 'utf8');
html = html.replace('./chart.js', `./${chartFile}`);
html = html.replace('./src/app.mjs', `./src/${runtimeHash}/app.${runtimeHash}.mjs`);
await writeFile(path.join(dist, 'index.html'), html);
let css = await readFile(path.join(root, 'theme.css'), 'utf8');
const cursorImport = /@import\s+['"]\.\/cursor\.css['"]\s*;?/;
if (cursorImport.test(css)) {
  const cursorCss = await readFile(path.join(root, 'cursor.css'), 'utf8');
  css = css.replace(cursorImport, cursorCss);
}
const cssBytes = Buffer.from(css, 'utf8');
const cssHash = sha256(cssBytes);
await writeFile(path.join(dist, `theme.${cssHash}.css`), cssBytes);
html = html.replace('./theme.css', `./theme.${cssHash}.css`);
await writeFile(path.join(dist, 'index.html'), html);
await mkdir(path.join(dist, 'fonts'), { recursive: true });
await cp(path.join(root, 'fonts', 'fira-code.woff2'), path.join(dist, 'fonts', 'fira-code.woff2'));
await cp(path.join(root, 'licenses'), path.join(dist, 'licenses'), { recursive: true, errorOnExist: true });
await cp(path.join(root, 'node_modules/chart.js/LICENSE.md'), path.join(dist, 'licenses/chart.js-LICENSE.md'));
console.log(`Built lean-practice (pack ${packHash}, runtime ${runtimeHash}).`);
