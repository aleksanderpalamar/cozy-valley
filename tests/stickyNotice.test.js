import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';

const read = (name) => readFileSync(new URL(`../src/styles/${name}.css`, import.meta.url), 'utf8');
const pixels = (css, pattern) => Number(css.match(pattern)?.[1]);

const touch = read('touchLayout');
const small = read('smallScreens');
const notice = read('stickyNotice');

const tabHeight = pixels(touch, /:is\(\.bag-tab, \.bag-close\) \{[^}]*min-height: (\d+)px/);
const padding = pixels(touch, /\.bag-header \{[^}]*padding: (\d+)px/);
const gap = pixels(small, /\.bag-header \{\s*gap: (\d+)px/);
const narrow = small.slice(small.indexOf('@media (max-width: 359px)'));
const HEADER_HEIGHT = /#bag \{[^}]*--bag-header-height: (\d+)px/;

test('com as abas em uma linha, o aviso do fogão começa onde o cabeçalho termina', () => {
  assert.equal(pixels(notice, HEADER_HEIGHT), tabHeight + 2 * padding);
});

test('com as abas em duas linhas, o aviso desce junto e não cobre nenhuma', () => {
  assert.match(narrow, /\.bag-header \{[^}]*display: grid/);
  assert.equal(pixels(narrow, HEADER_HEIGHT), 2 * tabHeight + gap + 2 * padding);
});

test('a posição e a rolagem do aviso seguem a altura do cabeçalho', () => {
  assert.match(notice, /\.panel-text \{\s*top: calc\(var\(--bag-header-height\) - 10px\)/);
  assert.match(notice, /scroll-padding-top: calc\(var\(--bag-header-height\) \+ 86px\)/);
});

test('o cabeçalho fica acima do aviso, para a sombra não cortar as abas', () => {
  const layerOf = (pattern) => pixels(notice, pattern);
  const header = layerOf(/\.bag-header \{\s*z-index: (\d+)/);
  assert.ok(header > layerOf(/#bag\[data-page='cook'\] \.panel-text \{[^}]*z-index: (\d+)/));
});
