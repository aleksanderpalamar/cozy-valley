import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { existsSync } from 'node:fs';
import { readFile } from 'node:fs/promises';
import { test } from 'node:test';
import lock from '../package-lock.json' with { type: 'json' };
import packageInfo from '../package.json' with { type: 'json' };

const ROOT = new URL('../', import.meta.url);
const OFFICIAL_TEXTS = Object.freeze({
  LICENSE: {
    digest: '3972dc9744f6499f0f9b2dbf76696f2ae7ad8af9b23dde66d6af86c9dfb36986',
    trimmedEnd: '',
  },
  'LICENSES/CC-BY-SA-4.0.txt': {
    digest: '28a9529c7d0bb4dc51f4bf5c116a3d16ef247a052f7591466768ddf563fd1cf5',
    trimmedEnd: '\n',
  },
});
const SHIPPED = Object.freeze({
  phaser: 'LICENSE.md',
  eventemitter3: 'LICENSE',
  rolldown: 'LICENSE',
  vite: 'LICENSE.md',
});
const PUBLIC_DOCUMENTS = ['README.md', 'LICENSING.md', 'THIRD_PARTY_NOTICES.md'];

const read = (path) => readFile(new URL(path, ROOT), 'utf8');
const flatten = (text) => text.replace(/\s+/g, ' ').trim();

test('os textos das licenças são os oficiais, palavra por palavra', async () => {
  for (const [path, { digest, trimmedEnd }] of Object.entries(OFFICIAL_TEXTS)) {
    const official = `${await read(path)}${trimmedEnd}`;
    assert.equal(createHash('sha256').update(official).digest('hex'), digest, path);
  }
});

test('o pacote declara a licença do código, e o escopo cita as duas', async () => {
  assert.equal(packageInfo.license, 'GPL-3.0-only');
  assert.equal(lock.packages[''].license, packageInfo.license);
  for (const path of ['README.md', 'LICENSING.md']) {
    const text = await read(path);
    for (const id of ['GPL-3.0-only', 'CC-BY-SA-4.0']) assert.ok(text.includes(id), `${path}: ${id}`);
    assert.doesNotMatch(text, /GPL-3\.0-or-later/);
  }
});

test('os avisos trazem a licença e a versão instalada de cada pacote entregue', async () => {
  const notices = flatten(await read('THIRD_PARTY_NOTICES.md'));
  for (const [name, file] of Object.entries(SHIPPED)) {
    const { version } = lock.packages[`node_modules/${name}`];
    const license = await read(`node_modules/${name}/${file}`);
    const [grant] = license.match(/Copyright \(c\)[\s\S]*?SOFTWARE\.(?=\s|$)/);
    assert.ok(notices.includes(`${name} ${version}`), name);
    assert.ok(notices.includes(flatten(grant)), name);
  }
});

test('os links relativos dos documentos públicos existem', async () => {
  for (const path of PUBLIC_DOCUMENTS) {
    const links = [...(await read(path)).matchAll(/\]\((?!https?:|#)([^)#]+)/g)];
    links.forEach(([, target]) => assert.ok(existsSync(new URL(target, ROOT)), `${path}: ${target}`));
  }
});
