import assert from 'node:assert/strict';
import { test } from 'node:test';
import { drawGrandfather, GRANDFATHER_SHEET, grandfatherPalette } from '../src/people/grandfather.js';
import { VILLAGERS, drawVillager, villagerPalette } from '../src/people/villagerSheets.js';
import { toPixels } from '../src/people/pixelGrid.js';

const print = (grid, palette) => Buffer.from(toPixels(grid, palette)).toString('base64');

test('o avô tem uma pose para cada quadro, só com cores conhecidas', () => {
  const frames = drawGrandfather();
  assert.equal(frames.length, GRANDFATHER_SHEET.count);
  const palette = grandfatherPalette();
  frames.forEach(({ width, height, cells }) => {
    assert.deepEqual({ width, height }, GRANDFATHER_SHEET.frame);
    [...cells].flat().forEach((ink) => assert.ok(!ink || ink === '.' || ink in palette, ink));
  });
});

test('ninguém no vale se confunde com o avô', () => {
  const grandfather = print(drawGrandfather()[0], grandfatherPalette());
  Object.keys(VILLAGERS).forEach((npcId) =>
    assert.notEqual(print(drawVillager(npcId)[0], villagerPalette(npcId)), grandfather),
  );
});
