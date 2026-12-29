import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { test } from 'node:test';
import { createSearchPlugin } from '../build/search/searchPlugin.js';
import { GAME_PAGE } from '../build/search/siteIdentity.js';
import { PIX_ACCOUNT } from '../src/support/pixAccount.js';
import { createPixCode } from '../src/support/pixCode.js';

const HOME = 'https://exemplo.test/';
const PACKAGE = { version: '1.2.3', homepage: HOME };
const root = new URL('../', import.meta.url);
const plugin = createSearchPlugin({ packageInfo: PACKAGE });
const tags = plugin.transformIndexHtml();

const contentOf = (key, name) =>
  tags.find(({ tag, attrs }) => tag === 'meta' && attrs[key] === name)?.attrs.content;

const emitFiles = async () => {
  const files = new Map();
  await plugin.generateBundle.call({
    emitFile: ({ fileName, source }) => files.set(fileName, String(source)),
  });
  return files;
};
const files = await emitFiles();

const readPng = async (path) => {
  const content = await readFile(new URL(`public/${path}`, root));
  return { width: content.readUInt32BE(16), height: content.readUInt32BE(20), bytes: content.length };
};

test('título e descrição da página são os mesmos do compartilhamento e cabem na busca', async () => {
  const page = await readFile(new URL('index.html', root), 'utf8');
  assert.ok(page.includes(`<title>${GAME_PAGE.title}</title>`));
  assert.ok(page.includes(`<meta name="description" content="${GAME_PAGE.description}" />`));
  assert.ok(GAME_PAGE.title.length <= 60);
  assert.ok(GAME_PAGE.description.length >= 70 && GAME_PAGE.description.length <= 160);
  assert.equal(contentOf('property', 'og:title'), GAME_PAGE.title);
  assert.equal(contentOf('property', 'og:description'), GAME_PAGE.description);
});

test('a página tem um endereço oficial e um cartão grande com imagem do próprio site', async () => {
  const canonical = tags.find(({ attrs }) => attrs.rel === 'canonical');
  assert.equal(canonical.attrs.href, HOME);
  assert.equal(contentOf('property', 'og:url'), HOME);
  assert.equal(contentOf('name', 'twitter:card'), 'summary_large_image');
  const image = contentOf('property', 'og:image');
  assert.ok(image.startsWith(HOME));
  const { width, height, bytes } = await readPng(image.slice(HOME.length));
  assert.equal(Number(contentOf('property', 'og:image:width')), width);
  assert.equal(Number(contentOf('property', 'og:image:height')), height);
  assert.ok(bytes < 300_000);
});

test('os dados estruturados descrevem o jogo sem inventar avaliação', () => {
  const [data] = tags.filter(({ tag }) => tag === 'script');
  assert.equal(data.attrs.type, 'application/ld+json');
  assert.doesNotMatch(data.children, /</);
  const game = JSON.parse(data.children);
  assert.ok(game['@type'].includes('VideoGame'));
  assert.equal(game.url, HOME);
  assert.equal(game.softwareVersion, '1.2.3');
  assert.equal(game.offers.price, '0');
  assert.equal(game.aggregateRating, undefined);
});

test('robôs encontram o mapa do site, e o mapa só lista páginas que existem', () => {
  const robots = files.get('robots.txt');
  assert.match(robots, /^User-agent: \*\nAllow: \/$/m);
  assert.ok(robots.includes(`Sitemap: ${HOME}sitemap.xml`));
  const addresses = [...files.get('sitemap.xml').matchAll(/<loc>(.*?)<\/loc>/g)].map(([, url]) => url);
  assert.deepEqual(addresses, [HOME, `${HOME}sobre.html`]);
  assert.ok(files.has('sobre.html'));
});

test('a apresentação tem texto, um título principal, caminho para o jogo e imagens descritas', async () => {
  const page = files.get('sobre.html');
  assert.equal(page.match(/<h1/g).length, 1);
  assert.match(page, /<html lang="pt-BR">/);
  assert.match(page, /<a [^>]*href="\.\/"/);
  assert.ok(page.includes(`<link rel="canonical" href="${HOME}sobre.html">`));
  assert.doesNotMatch(page, /<script|<style|\sstyle=|\son\w+=/);
  const images = [...page.matchAll(/<img [^>]*>/g)].map(([image]) => image);
  assert.ok(images.length >= 3);
  for (const image of images) {
    assert.match(image, /alt="[^"]{10,}"/);
    assert.match(image, /width="\d+" height="\d+"/);
    const [, path] = image.match(/src="\.\/([^"]+)"/);
    if (!files.has(path)) await readFile(new URL(`public/${path}`, root));
  }
  assert.ok(files.has('divulgacao/sobre.css'));
  assert.ok(page.includes(createPixCode(PIX_ACCOUNT)));
});

test('sem JavaScript, a página explica o jogo e leva à apresentação', async () => {
  const page = await readFile(new URL('index.html', root), 'utf8');
  const [, content] = page.match(/<noscript>([\s\S]*?)<\/noscript>/);
  assert.match(content, /JavaScript/);
  assert.match(content, /href="\/sobre\.html"/);
});
