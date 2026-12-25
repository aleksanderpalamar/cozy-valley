import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { test } from 'node:test';

const PNG_COLOR_TYPE = 25;
const OPAQUE_RGB = 2;

const readPublic = (path) => readFile(new URL(`../public/${path}`, import.meta.url));
const manifest = JSON.parse(await readPublic('manifest.webmanifest'));
const page = await readFile(new URL('../index.html', import.meta.url), 'utf8');

const describePng = async (path) => {
  const content = await readPublic(path);
  return {
    size: `${content.readUInt32BE(16)}x${content.readUInt32BE(20)}`,
    isOpaque: content[PNG_COLOR_TYPE] === OPAQUE_RGB,
  };
};

test('o manifest identifica o jogo e abre como aplicativo', () => {
  assert.equal(manifest.name, 'Cozy Valley');
  assert.ok(manifest.short_name.length <= 12);
  assert.ok(manifest.description.length > 0);
  assert.equal(manifest.lang, 'pt-BR');
  assert.equal(manifest.id, 'cozy-valley');
  assert.equal(manifest.display, 'standalone');
});

test('abre no menu inicial em qualquer endereço de hospedagem', () => {
  const address = 'https://exemplo.test/jogos/manifest.webmanifest';
  assert.equal(new URL(manifest.start_url, address).href, 'https://exemplo.test/jogos/');
  assert.equal(new URL(manifest.scope, address).href, 'https://exemplo.test/jogos/');
});

test('não prende o aparelho a uma orientação', () => {
  assert.equal(manifest.orientation, undefined);
});

test('a página usa o manifest e as mesmas cores', () => {
  assert.match(page, /rel="manifest" href="\/manifest\.webmanifest"/);
  assert.match(page, new RegExp(`name="theme-color" content="${manifest.theme_color}"`));
  assert.match(manifest.background_color, /^#[0-9a-f]{6}$/);
});

test('há ícones normais e recortáveis nos dois tamanhos pedidos', () => {
  const kinds = manifest.icons.map(({ sizes, purpose }) => `${purpose} ${sizes}`).sort();
  assert.deepEqual(kinds, ['any 192x192', 'any 512x512', 'maskable 192x192', 'maskable 512x512']);
});

test('cada ícone existe, tem o tamanho declarado e não deixa vazios ao ser recortado', async () => {
  for (const { src, sizes, type, purpose } of manifest.icons) {
    const { size, isOpaque } = await describePng(src);
    assert.equal(size, sizes, src);
    assert.equal(type, 'image/png');
    if (purpose === 'maskable') assert.ok(isOpaque, src);
  }
});

test('o iOS recebe um ícone opaco de 180 pixels', async () => {
  const [, path] = page.match(/rel="apple-touch-icon" href="\/([^"]+)"/);
  assert.deepEqual(await describePng(path), { size: '180x180', isOpaque: true });
});
