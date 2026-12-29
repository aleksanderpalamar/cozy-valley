import assert from 'node:assert/strict';
import { mkdir, mkdtemp, readFile, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { test } from 'node:test';
import { describeBuild } from '../build/describeBuild.js';

const createDist = async (t, files) => {
  const directory = await mkdtemp(join(tmpdir(), 'cozy-dist-'));
  t.after(() => rm(directory, { recursive: true }));
  await mkdir(join(directory, 'assets'));
  await Promise.all(
    Object.entries(files).map(([path, content]) => writeFile(join(directory, path), content)),
  );
  return directory;
};
const FILES = { 'index.html': '<html>', 'assets/a.js': 'a', 'sw.js': 'antigo' };

test('lista todos os arquivos publicados, menos o próprio worker', async (t) => {
  const { files } = await describeBuild(await createDist(t, FILES), '1.0.0');
  assert.deepEqual(files.map(({ path }) => path), ['', 'assets/a.js']);
  assert.equal(files[1].integrity, 'sha256-ypeBEsobvcr6wjGzmiPcTaeG7/gUfE5yuYB3ha/uSLs=');
});

test('o que só serve aos buscadores fica fora do cache do jogo', async (t) => {
  const directory = await createDist(t, {
    ...FILES,
    'robots.txt': 'a',
    'sitemap.xml': 'a',
    'sobre.html': 'a',
  });
  await mkdir(join(directory, 'divulgacao'));
  await writeFile(join(directory, 'divulgacao/vila.webp'), 'a');
  const { files } = await describeBuild(directory, '1.0.0');
  assert.deepEqual(files.map(({ path }) => path), ['', 'assets/a.js']);
});

test('a versão muda com qualquer conteúdo e só com ele', async (t) => {
  const versionOf = async (files) =>
    (await describeBuild(await createDist(t, files), '1.0.0')).version;
  const original = await versionOf(FILES);
  assert.match(original, /^1\.0\.0-[0-9a-f]{12}$/);
  assert.equal(await versionOf({ ...FILES, 'sw.js': 'outro' }), original);
  assert.notEqual(await versionOf({ ...FILES, 'assets/a.js': 'b' }), original);
});

test('o cache do jogo e o banco de saves não se conhecem', async () => {
  const sources = ['precache', 'workerRuntime', 'serviceWorker', 'offlineClient'];
  for (const name of sources) {
    const source = await readFile(new URL(`../src/offline/${name}.js`, import.meta.url), 'utf8');
    assert.doesNotMatch(source, /indexedDB|saves\//);
  }
});
