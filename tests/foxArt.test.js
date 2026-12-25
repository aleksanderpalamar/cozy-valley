import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { test } from 'node:test';
import { DEFAULT_LOOK, Headwear, LOOK_OPTIONS } from '../src/domain/protagonist/lookCatalog.js';
import { FOX_SHEETS, FoxSheet, composeSheet } from '../src/fox/foxSheets.js';
import { toPixels } from '../src/fox/pixelGrid.js';
import { WARDROBE, resolvePalette } from '../src/fox/wardrobe.js';

const APPROVED = Object.freeze({
  [FoxSheet.PLAYER]: 'e65ae146830730093fd057bb74e3f0c59c3aa7b2176b73ea6472d06b574b1ba0',
  [FoxSheet.CARE]: '641fc77a4d9bb730286ee04dfeb28d0d8d69654a4e7770034ff15b79fbca84d4',
  [FoxSheet.REST]: 'b1d89c22f636760f2f8476b280e32a599e1607e78ebae145b329e3d92dd0ff9e',
  [FoxSheet.FACES]: '6007a66c667c53a87f3ad00f29f34944ef39b07ecb204f68a5536ff204a5b3b6',
});

const drawSheet = (sheet, look) => {
  const { frame, columns } = FOX_SHEETS[sheet];
  const grids = composeSheet(sheet, look);
  const width = frame.width * columns;
  const pixels = new Uint8Array(width * frame.height * (grids.length / columns) * 4);
  grids.forEach((grid, index) => {
    const source = toPixels(grid, resolvePalette(look));
    const left = (index % columns) * frame.width;
    const top = Math.floor(index / columns) * frame.height;
    for (let row = 0; row < frame.height; row += 1) {
      const line = source.subarray(row * frame.width * 4, (row + 1) * frame.width * 4);
      pixels.set(line, ((top + row) * width + left) * 4);
    }
  });
  return pixels;
};

const shapeOf = (sheet, look) =>
  composeSheet(sheet, look).map(({ cells }) => cells.map((cell) => (cell === null ? '.' : cell)).join(''));

test('a aparência padrão é, pixel a pixel, a raposinha aprovada', () => {
  Object.entries(APPROVED).forEach(([sheet, hash]) => {
    const drawn = createHash('sha256').update(drawSheet(sheet, DEFAULT_LOOK)).digest('hex');
    assert.equal(drawn, hash, sheet);
  });
});

test('trocar de cor muda a tinta, nunca o traço', () => {
  ['fur', 'outfit', 'scarf'].forEach((part) =>
    LOOK_OPTIONS[part].forEach((option) => {
      const look = { ...DEFAULT_LOOK, [part]: option };
      Object.values(FoxSheet).forEach((sheet) => {
        assert.deepEqual(shapeOf(sheet, look), shapeOf(sheet, DEFAULT_LOOK));
        assert.equal(composeSheet(sheet, look), composeSheet(sheet, DEFAULT_LOOK));
      });
    }),
  );
});

test('cada opção tem nome, tinta completa e um resultado só dela', () => {
  Object.entries(LOOK_OPTIONS).forEach(([part, options]) => {
    const labels = options.map((option) => WARDROBE[part].options[option].label);
    assert.ok(labels.every(Boolean) && WARDROBE[part].label, part);
    assert.equal(new Set(labels).size, options.length);
    const drawings = options.map((option) =>
      createHash('sha256')
        .update(drawSheet(FoxSheet.PLAYER, { ...DEFAULT_LOOK, [part]: option }))
        .digest('hex'),
    );
    assert.equal(new Set(drawings).size, options.length, part);
  });
});

test('todo pixel de toda pose tem cor em qualquer combinação', () => {
  Object.keys(LOOK_OPTIONS).forEach((part) =>
    LOOK_OPTIONS[part].forEach((option) => {
      const look = { ...DEFAULT_LOOK, [part]: option };
      const palette = resolvePalette(look);
      Object.values(FoxSheet).forEach((sheet) =>
        composeSheet(sheet, look).forEach(({ cells }) =>
          cells.forEach((cell) => assert.ok(cell === null || palette[cell], `${option} ${cell}`)),
        ),
      );
    }),
  );
});

test('sem a folhinha, só ela some: o resto do corpo fica igual', () => {
  const bare = { ...DEFAULT_LOOK, headwear: Headwear.NONE };
  const leafInks = new Set('hijlo');
  [FoxSheet.PLAYER, FoxSheet.CARE, FoxSheet.REST].forEach((sheet) => {
    const [dressed, plain] = [composeSheet(sheet, DEFAULT_LOOK), composeSheet(sheet, bare)];
    dressed.forEach(({ cells }, index) => {
      assert.ok(cells.some((cell) => leafInks.has(cell)));
      assert.ok(!plain[index].cells.some((cell) => leafInks.has(cell)));
      cells.forEach((cell, at) => {
        if (!leafInks.has(cell)) assert.equal(plain[index].cells[at], cell);
      });
    });
  });
});

test('as poses da esquerda espelham as da direita', () => {
  const frames = composeSheet(FoxSheet.PLAYER, DEFAULT_LOOK);
  const { width } = FOX_SHEETS[FoxSheet.PLAYER].frame;
  [0, 1, 2, 3].forEach((step) => {
    const [left, right] = [frames[8 + step].cells, frames[12 + step].cells];
    left.forEach((cell, at) => {
      const column = at % width;
      assert.equal(cell, right[at - column + width - 1 - column]);
    });
  });
});
