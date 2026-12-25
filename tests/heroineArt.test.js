import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { test } from 'node:test';
import {
  DEFAULT_LOOK,
  Headwear,
  LOOK_OPTIONS,
  LookPart,
} from '../src/domain/protagonist/lookCatalog.js';
import { PHYSIQUES, Physique } from '../src/domain/protagonist/physique.js';
import { HEROINE_SHEETS, HeroineSheet, composeSheet } from '../src/people/heroineSheets.js';
import { MOTIONS, framesOf } from '../src/people/motions.js';
import { toPixels } from '../src/people/pixelGrid.js';
import { WARDROBE, resolvePalette } from '../src/people/wardrobe.js';

const COLOR_PARTS = [LookPart.SKIN, LookPart.HAIR_COLOR, LookPart.OUTFIT, LookPart.SCARF];
const SHEETS = Object.values(HeroineSheet);

const drawn = (sheet, look, physique = Physique.TYPE_A) => composeSheet(sheet, { physique, look });

const eachLook = (check) =>
  PHYSIQUES.forEach((physique) =>
    Object.entries(LOOK_OPTIONS).forEach(([part, options]) =>
      options.forEach((option) =>
        check({ ...DEFAULT_LOOK, [part]: option }, physique, `${physique} ${part} ${option}`),
      ),
    ),
  );

const digest = (sheet, look, physique) => {
  const hash = createHash('sha256');
  drawn(sheet, look, physique).forEach((grid) => hash.update(toPixels(grid, resolvePalette(look))));
  return hash.digest('hex');
};

test('cada folha tem todos os quadros, no tamanho certo', () => {
  eachLook((look, physique, label) =>
    SHEETS.forEach((sheet) => {
      const { frame, count } = HEROINE_SHEETS[sheet];
      const grids = drawn(sheet, look, physique);
      assert.equal(grids.length, count, label);
      grids.forEach(({ width, height, cells }) => {
        assert.deepEqual({ width, height }, { ...frame });
        assert.equal(cells.length, width * height, `${label} ${sheet}`);
      });
    }),
  );
});

test('trocar de cor muda a tinta, nunca o traço', () => {
  COLOR_PARTS.forEach((part) =>
    LOOK_OPTIONS[part].forEach((option) =>
      SHEETS.forEach((sheet) =>
        assert.equal(
          drawn(sheet, { ...DEFAULT_LOOK, [part]: option }),
          drawn(sheet, DEFAULT_LOOK),
        ),
      ),
    ),
  );
});

test('cada opção tem nome, tinta completa e um resultado só dela', () => {
  Object.entries(LOOK_OPTIONS).forEach(([part, options]) => {
    const labels = options.map((option) => WARDROBE[part].options[option].label);
    assert.ok(labels.every(Boolean) && WARDROBE[part].label, part);
    assert.equal(new Set(labels).size, options.length);
    const drawings = options.map((option) =>
      digest(HeroineSheet.PLAYER, { ...DEFAULT_LOOK, [part]: option }),
    );
    assert.equal(new Set(drawings).size, options.length, part);
  });
});

test('todo pixel de toda pose tem cor em qualquer aparência', () => {
  eachLook((look, physique, label) => {
    const palette = resolvePalette(look);
    SHEETS.forEach((sheet) =>
      drawn(sheet, look, physique).forEach(({ cells }) =>
        cells.forEach((cell) => assert.ok(cell === null || palette[cell], `${label} ${cell}`)),
      ),
    );
  });
});

test('todo penteado mostra o rosto de frente e de lado, e só cabelo de costas', () => {
  LOOK_OPTIONS[LookPart.HAIR_STYLE].forEach((hairStyle) => {
    const frames = drawn(HeroineSheet.PLAYER, { ...DEFAULT_LOOK, hairStyle });
    const [front, , , , back, , , , left, , , , right] = frames.map(({ cells }) => new Set(cells));
    [front, left, right].forEach((inks) =>
      ['c', 'e', 'g', 'p', 'r'].forEach((ink) => assert.ok(inks.has(ink), `${hairStyle} ${ink}`)),
    );
    assert.ok(back.has('e'));
    ['g', 'p', 'r'].forEach((ink) => assert.ok(!back.has(ink), `${hairStyle} costas ${ink}`));
  });
});

test('sem a folhinha, só ela some: o resto do corpo fica igual', () => {
  const leafInks = new Set('hijlo');
  LOOK_OPTIONS[LookPart.HAIR_STYLE].forEach((hairStyle) => {
    const worn = { ...DEFAULT_LOOK, hairStyle };
    const bare = { ...worn, headwear: Headwear.NONE };
    [HeroineSheet.PLAYER, HeroineSheet.CARE, HeroineSheet.WORK, HeroineSheet.REST].forEach((sheet) => {
      const [dressed, plain] = [drawn(sheet, worn), drawn(sheet, bare)];
      dressed.forEach(({ cells }, index) => {
        assert.ok(cells.some((cell) => leafInks.has(cell)));
        assert.ok(!plain[index].cells.some((cell) => leafInks.has(cell)));
        cells.forEach((cell, at) => {
          if (!leafInks.has(cell)) assert.equal(plain[index].cells[at], cell);
        });
      });
    });
  });
});

test('as poses da esquerda espelham as da direita', () => {
  const { width } = HEROINE_SHEETS[HeroineSheet.PLAYER].frame;
  [HeroineSheet.PLAYER, HeroineSheet.CARE, HeroineSheet.WORK].forEach((sheet) => {
    const frames = drawn(sheet, DEFAULT_LOOK);
    [0, 1, 2, 3].forEach((step) => {
      const [left, right] = [frames[8 + step].cells, frames[12 + step].cells];
      left.forEach((cell, at) => {
        const column = at % width;
        assert.equal(cell, right[at - column + width - 1 - column]);
      });
    });
  });
});

test('cada movimento mexe o corpo e usa quadros que existem', () => {
  Object.values(MOTIONS).forEach((motion) => {
    const frames = drawn(motion.sheet, DEFAULT_LOOK);
    ['down', 'left', 'right'].forEach((facing) => {
      const shown = [...new Set(framesOf(motion, facing))].map((index) => frames[index].cells.join());
      assert.ok(shown.length > 1, motion.activity);
      assert.equal(new Set(shown).size, shown.length, `${motion.activity} ${facing}`);
    });
  });
});

test('cada tipo físico tem o próprio corpo em toda pose, com qualquer penteado', () => {
  LOOK_OPTIONS[LookPart.HAIR_STYLE].forEach((hairStyle) => {
    const look = { ...DEFAULT_LOOK, hairStyle };
    [HeroineSheet.PLAYER, HeroineSheet.CARE, HeroineSheet.WORK, HeroineSheet.FACES].forEach((sheet) => {
      const bodies = PHYSIQUES.map((physique) => drawn(sheet, look, physique));
      bodies[0].forEach((_, index) => {
        const poses = bodies.map((frames) => frames[index].cells.join());
        assert.equal(new Set(poses).size, PHYSIQUES.length, `${hairStyle} ${sheet} ${index}`);
      });
    });
  });
});

test('todo corpo pisa na mesma linha e espelha a esquerda na direita', () => {
  const { width, height } = HEROINE_SHEETS[HeroineSheet.PLAYER].frame;
  const footLine = (cells) => Math.floor(cells.findLastIndex((cell) => cell !== null) / width);
  PHYSIQUES.forEach((physique) => {
    const frames = drawn(HeroineSheet.PLAYER, DEFAULT_LOOK, physique);
    const lines = new Set(frames.map(({ cells }) => footLine(cells)));
    assert.equal(lines.size, 1, physique);
    assert.ok([...lines][0] < height);
    frames[8].cells.forEach((cell, at) => {
      const column = at % width;
      assert.equal(cell, frames[12].cells[at - column + width - 1 - column]);
    });
  });
});
