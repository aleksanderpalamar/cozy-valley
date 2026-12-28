import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { test } from 'node:test';
import { HUD_ICONS, HUD_ICON_SIZE } from '../src/hud/art/hudIconShapes.js';
import { formatCoins } from '../src/hud/wallet.js';
import { ART_PALETTE } from '../src/library/art/inks.js';

const page = await readFile(new URL('../index.html', import.meta.url), 'utf8');
const isInside = (inner, outer) => page.indexOf(outer) < page.indexOf(inner);

test('cada botão da HUD tem um ícone inteiro, com as cores do vale', () => {
  assert.deepEqual(Object.keys(HUD_ICONS), ['bag-button', 'journal-button', 'menu-button']);
  Object.values(HUD_ICONS).forEach((rows) => {
    assert.equal(rows.length, HUD_ICON_SIZE);
    rows.forEach((row) => {
      assert.equal(row.length, HUD_ICON_SIZE, row);
      [...row].forEach((ink) => assert.ok(ink === '.' || ink in ART_PALETTE, ink));
    });
  });
});

test('os botões com ícone continuam com nome para quem não vê o desenho', () => {
  Object.entries({ 'bag-button': 'Mochila', 'journal-button': 'Diário', 'menu-button': 'Configurações' }).forEach(
    ([id, name]) => {
      const [, button] = page.match(new RegExp(`<button id="${id}"([^]*?)</button>`));
      assert.match(button, new RegExp(`class="hud-button-label">${name}<`));
    },
  );
});

test('as moedas ficam logo depois do relógio, fora do canto dos botões', () => {
  assert.ok(isInside('id="wallet"', 'id="clock"'));
  assert.ok(isInside('id="corner"', 'id="wallet"'));
});

test('quantias grandes separam os milhares', () => {
  assert.deepEqual([0, 197, 1250, 1000000].map(formatCoins), ['0', '197', '1.250', '1.000.000']);
});
