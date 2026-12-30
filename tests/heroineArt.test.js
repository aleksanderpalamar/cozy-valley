import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { test } from 'node:test';
import {
  DEFAULT_LOOK,
  FacialHair,
  Headwear,
  LOOK_OPTIONS,
  LookPart,
  Neckwear,
} from '../src/domain/protagonist/lookCatalog.js';
import { PHYSIQUES, Physique } from '../src/domain/protagonist/physique.js';
import { HEROINE_SHEETS, HeroineSheet, composeSheet } from '../src/people/heroineSheets.js';
import { MOTIONS, framesOf } from '../src/people/motions.js';
import { drawSwimmer } from '../src/sea/art/swimmerSheet.js';
import { toPixels } from '../src/people/pixelGrid.js';
import { WARDROBE, resolvePalette } from '../src/people/wardrobe.js';

const COLOR_PARTS = [
  LookPart.SKIN,
  LookPart.HAIR_COLOR,
  LookPart.FACIAL_HAIR_COLOR,
  LookPart.OUTFIT,
  LookPart.ACCESSORY_COLOR,
];
const SHEETS = Object.values(HeroineSheet);

const drawn = (sheet, look, physique = Physique.FEMININE) => composeSheet(sheet, { physique, look });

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
      digest(HeroineSheet.PLAYER, { ...DEFAULT_LOOK, facialHair: FacialHair.FULL_BEARD, [part]: option }),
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

test('todo chapéu cobre o topo, deixa o rosto à mostra e sai para dormir', () => {
  const bare = { ...DEFAULT_LOOK, neckwear: Neckwear.NONE };
  LOOK_OPTIONS[LookPart.HAIR_STYLE].forEach((hairStyle) =>
    [Headwear.HAT, Headwear.CAP, Headwear.BOW].forEach((headwear) => {
      const plain = { ...bare, hairStyle };
      const worn = { ...plain, headwear };
      drawn(HeroineSheet.PLAYER, worn).forEach(({ cells, width }, index) => {
        const label = `${hairStyle} ${headwear} ${index}`;
        assert.ok(cells.slice(0, width * 11).some((cell) => 'yz'.includes(cell)), label);
        const eyes = (grid) => grid.cells.slice(width * 15, width * 18).join();
        assert.equal(eyes({ cells }), eyes(drawn(HeroineSheet.PLAYER, plain)[index]), label);
      });
      [HeroineSheet.REST, HeroineSheet.FACES].forEach((sheet) =>
        assert.equal(drawn(sheet, worn).map(({ cells }) => cells.join()).join(), drawn(sheet, plain).map(({ cells }) => cells.join()).join()),
      );
    }),
  );
});

test('barba e bigode aparecem de frente e de lado, nunca de costas', () => {
  Object.values(FacialHair).filter((option) => option !== FacialHair.NONE).forEach((facialHair) => {
    const frames = drawn(HeroineSheet.PLAYER, { ...DEFAULT_LOOK, facialHair }, Physique.MASCULINE);
    const isShown = ({ cells }) => cells.includes('E');
    [0, 8, 12].forEach((index) => assert.ok(isShown(frames[index]), `${facialHair} ${index}`));
    assert.equal(isShown(frames[4]), false, facialHair);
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
    const frames =
      motion.sheet in HEROINE_SHEETS
        ? drawn(motion.sheet, DEFAULT_LOOK)
        : drawSwimmer({ physique: Physique.FEMININE, look: DEFAULT_LOOK }, []);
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
