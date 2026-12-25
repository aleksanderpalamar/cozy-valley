import assert from 'node:assert/strict';
import { test } from 'node:test';
import { InteractionKind, resolveInteraction } from '../src/domain/interaction.js';
import { REGIONS, RegionId, createRegionMap } from '../src/domain/regions.js';
import { Terrain } from '../src/domain/terrain.js';
import { WaterSourceId, findShore, findWells, isSaltWater } from '../src/domain/waterSources.js';
import { reachableTiles, tileKey } from './support/reachableTiles.js';

const mapOf = (regionId) => createRegionMap(regionId).map;
const NEIGHBORS = [[0, 1], [0, -1], [1, 0], [-1, 0]];
const facingWater = (regionId) => {
  const map = mapOf(regionId);
  return [...reachableTiles(map)].flatMap((key) => {
    const [column, row] = key.split(',').map(Number);
    return NEIGHBORS.map(([x, y]) => findShore(regionId, map, { column: column + x, row: row + y }));
  }).filter((shore) => shore !== null);
};

test('o poço da vila pode ser alcançado e oferece água', () => {
  const map = mapOf(RegionId.VILLAGE);
  const [well, ...others] = findWells(map);
  assert.equal(others.length, 0);
  assert.equal(well.sourceId, WaterSourceId.WELL);
  const front = { column: Math.floor(well.x / 16), row: Math.floor(well.y / 16) };
  assert.ok(reachableTiles(map).has(tileKey(front)));
  const position = { x: well.x, y: well.y + 4 };
  assert.equal(resolveInteraction(position, { waters: [well] }).kind, InteractionKind.WATER);
  assert.equal(resolveInteraction({ x: well.x, y: well.y + 60 }, { waters: [well] }), null);
});

test('lagos, rio e gruta têm margens acessíveis com a fonte certa', () => {
  const expected = {
    [RegionId.FARM]: WaterSourceId.LAKE,
    [RegionId.VILLAGE]: WaterSourceId.LAKE,
    [RegionId.RUINS]: WaterSourceId.LAKE,
    [RegionId.ROAD]: WaterSourceId.RIVER,
    [RegionId.CAVE]: WaterSourceId.GROTTO,
  };
  Object.entries(expected).forEach(([regionId, sourceId]) => {
    const shores = facingWater(regionId);
    assert.ok(shores.length > 0, regionId);
    shores.forEach((shore) => assert.equal(shore.sourceId, sourceId));
  });
});

test('o mar não mata a sede, e fora do mapa não há água', () => {
  assert.deepEqual(facingWater(RegionId.BEACH), []);
  const map = mapOf(RegionId.BEACH);
  map.terrain.forEach((row, index) =>
    row.forEach((terrain, column) => {
      if (terrain === Terrain.SEA) assert.equal(findShore(RegionId.BEACH, map, { column, row: index }), null);
    }),
  );
  Object.keys(REGIONS).forEach((regionId) =>
    [{ column: -1, row: 0 }, { column: 0, row: -1 }, { column: 9999, row: 9999 }].forEach((tile) =>
      assert.equal(findShore(regionId, mapOf(regionId), tile), null),
    ),
  );
});

test('a ponte não é margem: só água fechada para caminhar oferece bebida', () => {
  const map = mapOf(RegionId.ROAD);
  map.terrain.forEach((row, index) =>
    row.forEach((terrain, column) => {
      if (terrain !== Terrain.WATER || map.solid[index][column]) return;
      assert.equal(findShore(RegionId.ROAD, map, { column, row: index }), null);
    }),
  );
});

test('só o mar é reconhecido como água salgada', () => {
  const beach = mapOf(RegionId.BEACH);
  assert.equal(isSaltWater(RegionId.BEACH, beach, { column: 50, row: 8 }), true);
  assert.equal(isSaltWater(RegionId.FARM, mapOf(RegionId.FARM), { column: 10, row: 21 }), false);
});
