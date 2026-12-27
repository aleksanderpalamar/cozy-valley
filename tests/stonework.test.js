import assert from 'node:assert/strict';
import { test } from 'node:test';
import { DEPOSITS } from '../src/domain/cave/deposits.js';
import { DEEP_LEVEL_IDS } from '../src/domain/cave/caveLevels.js';
import { regionMapOf } from '../src/domain/regionMaps.js';
import { STRUCTURES, StructureKind } from '../src/domain/structures.js';
import { GRAVE_SHAPES } from '../src/cemetery/art/graveShapes.js';
import { settleSnow, withSnow } from '../src/cemetery/art/snowfall.js';
import { inksOf } from '../src/mining/art/stoneInks.js';
import { STONE_FRAME } from '../src/mining/art/stoneShapes.js';
import { drawStonework, isStonework } from '../src/mining/art/stoneSheet.js';

const drawn = drawStonework();

test('cada desenho só usa tintas da própria paleta e cabe no quadro', () => {
  drawn.forEach(({ type, grid }) => {
    const inks = inksOf(type);
    assert.deepEqual([grid.width, grid.height], [STONE_FRAME.width, STONE_FRAME.height]);
    const used = grid.cells.filter((ink) => ink !== null);
    assert.ok(used.length > 60, type);
    used.forEach((ink) => assert.match(inks[ink] ?? '', /^#[0-9a-f]{6}$/, `${type} ${ink}`));
  });
});

test('os depósitos se distinguem pela forma, não só pela cor', () => {
  const silhouettes = drawn
    .filter(({ type }) => type in DEPOSITS)
    .map(({ grid }) => grid.cells.map((ink) => (ink === null ? '.' : 'x')).join(''));
  assert.equal(silhouettes.length, Object.keys(DEPOSITS).length);
  silhouettes.forEach((first, index) =>
    silhouettes.slice(index + 1).forEach((second) => {
      const different = [...first].filter((cell, place) => cell !== second[place]).length;
      assert.ok(different >= 12, `${index}: ${different}`);
    }),
  );
});

test('todo objeto novo dos níveis e das construções tem desenho', () => {
  [StructureKind.IRON_LAMP, StructureKind.CRYSTAL_BED, StructureKind.SUNDIAL].forEach((kind) =>
    assert.ok(isStonework({ type: STRUCTURES[kind].prop })),
  );
  const placed = new Set(DEEP_LEVEL_IDS.flatMap((regionId) => regionMapOf(regionId).props.map(({ type }) => type)));
  assert.ok([...placed].filter((type) => isStonework({ type })).length >= 17);
});

test('no inverno a neve pousa só nas pedras do cemitério, sem mudar a silhueta', () => {
  const shapeOf = ({ cells }) => cells.map((ink) => ink === null);
  drawn.forEach((drawing) => {
    const snowy = settleSnow(drawing);
    assert.deepEqual(shapeOf(snowy.grid), shapeOf(drawing.grid), drawing.type);
    assert.equal(snowy.grid.cells.includes('S'), drawing.type in GRAVE_SHAPES, drawing.type);
    snowy.grid.cells
      .filter((ink) => ink !== null)
      .forEach((ink) => assert.match(withSnow(inksOf(drawing.type))[ink] ?? '', /^#[0-9a-f]{6}$/));
  });
});
