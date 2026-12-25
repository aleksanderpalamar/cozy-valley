import assert from 'node:assert/strict';
import { readFile, readdir } from 'node:fs/promises';
import { test } from 'node:test';
import { CONTENT_POLICY, contentSecurityPlugin } from '../build/contentSecurityPlugin.js';

const root = new URL('../', import.meta.url);

const readSources = async () => {
  const files = await readdir(new URL('src/', root), { recursive: true });
  const scripts = files.filter((file) => file.endsWith('.js'));
  return Promise.all(
    scripts.map(async (file) => [file, await readFile(new URL(`src/${file}`, root), 'utf8')]),
  );
};

test('a política só aceita código do próprio endereço e não abre exceções', () => {
  assert.match(CONTENT_POLICY, /default-src 'none'/);
  assert.match(CONTENT_POLICY, /script-src 'self';/);
  assert.match(CONTENT_POLICY, /connect-src 'self';/);
  assert.doesNotMatch(CONTENT_POLICY, /unsafe|\*|https?:/);
});

test('a política entra só na compilação, antes de qualquer outro recurso', () => {
  const { apply, transformIndexHtml } = contentSecurityPlugin();
  assert.equal(apply, 'build');
  const [{ tag, attrs, injectTo }] = transformIndexHtml();
  assert.deepEqual([tag, attrs.content, injectTo], ['meta', CONTENT_POLICY, 'head-prepend']);
});

test('a página não tem código nem estilo embutido', async () => {
  const page = await readFile(new URL('index.html', root), 'utf8');
  assert.doesNotMatch(page, /<script(?![^>]*\bsrc=)|<style|\sstyle=|\son\w+=/);
});

test('o jogo não monta HTML com texto, não executa texto e não fala com outros endereços', async () => {
  const forbidden =
    /innerHTML|outerHTML|insertAdjacentHTML|document\.write|\beval\(|new Function|sendBeacon|WebSocket|https?:\/\//;
  (await readSources()).forEach(([file, source]) => assert.doesNotMatch(source, forbidden, file));
});
