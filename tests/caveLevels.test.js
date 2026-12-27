import assert from 'node:assert/strict';
import { test } from 'node:test';
import { CAVE_LEVELS, DEEP_LEVEL_IDS, levelOf } from '../src/domain/cave/caveLevels.js';
import { HARVESTABLES, isHarvestNode } from '../src/domain/harvesting.js';
import { createGameState } from '../src/domain/gameState.js';
import { resolveLand } from '../src/domain/land.js';
import { Prop } from '../src/domain/props.js';
import { ExitId, REGIONS, RegionId, createRegionMap, findExit, resolveArrival, resolveDestination } from '../src/domain/regions.js';
import { Terrain } from '../src/domain/terrain.js';
import { reachableTiles, tileKey } from './support/reachableTiles.js';

const mapOf = (regionId) => createRegionMap(regionId).map;
const isGate = ({ type }) => type === Prop.RUBBLE;
const spotOf = (regionId, prop) => `${regionId}:${tileKey(prop)}`;
const openGates = (regionId) => {
  const map = mapOf(regionId);
  const cleared = Object.fromEntries(map.props.filter(isGate).map((prop) => [spotOf(regionId, prop), null]));
  return resolveLand(map, regionId, { ...createGameState(), land: { cleared } });
};

test('a gruta tem cinco níveis numerados, e o primeiro é a gruta de sempre', () => {
  assert.deepEqual(CAVE_LEVELS.map(({ number }) => number), [1, 2, 3, 4, 5]);
  assert.equal(CAVE_LEVELS[0].regionId, RegionId.CAVE);
  assert.equal(levelOf(RegionId.CAVE_ANCIENT).number, 5);
  assert.equal(levelOf(RegionId.FARM), null);
  assert.equal(new Set(CAVE_LEVELS.map(({ regionId }) => REGIONS[regionId].name)).size, 5);
});

test('o primeiro nível só ganhou uma escada: cobre, pedra e cristais seguem no lugar', () => {
  const map = mapOf(RegionId.CAVE);
  const count = (type) => map.props.filter((prop) => prop.type === type).length;
  assert.deepEqual([map.columns, map.rows], [58, 44]);
  assert.deepEqual([count(Prop.ORE), count(Prop.ROCK), count(Prop.DEW_CRYSTAL)], [7, 5, 3]);
  assert.deepEqual(map.exits.filter(({ exitId }) => exitId === ExitId.NORTH).map(tileKey), ['23,3', '24,3']);
});

test('descer e subir levam ao vizinho certo, do primeiro ao quinto nível', () => {
  CAVE_LEVELS.slice(1).forEach(({ regionId }, index) => {
    const above = CAVE_LEVELS[index].regionId;
    assert.deepEqual(
      [resolveDestination(above, ExitId.NORTH).regionId, resolveDestination(regionId, ExitId.SOUTH).regionId],
      [regionId, above],
    );
  });
  assert.equal(resolveDestination(RegionId.CAVE_ANCIENT, ExitId.NORTH), null);
});

for (const regionId of DEEP_LEVEL_IDS) {
  const { name } = REGIONS[regionId];
  const map = mapOf(regionId);
  const closed = reachableTiles(map);
  const opened = reachableTiles(openGates(regionId));

  test(`${name}: a escada de subida é alcançada sem picareta, de qualquer chegada`, () => {
    const ways = map.exits.filter(({ exitId }) => exitId !== ExitId.EAST);
    ways.forEach((exit) => assert.ok(closed.has(tileKey(exit)), tileKey(exit)));
    [...new Set(ways.map(({ exitId }) => exitId))].forEach((exitId) => {
      const arrival = resolveArrival(map, exitId);
      assert.equal(findExit(map, arrival), null);
      assert.ok(closed.has(tileKey(arrival)), exitId);
    });
  });

  test(`${name}: a passagem fechada fica livre com a picareta, e quem chega por ela sempre pode voltar`, () => {
    const east = map.exits.filter(({ exitId }) => exitId === ExitId.EAST);
    east.forEach((exit) => assert.ok(opened.has(tileKey(exit))));
    if (east.length === 0) return;
    const spawn = resolveArrival(map, ExitId.EAST);
    assert.ok(reachableTiles({ ...map, spawn }).has(tileKey(east[0])));
  });

  test(`${name}: a borda só é alcançada pelas saídas, mesmo sem nenhum depósito`, () => {
    const cleared = Object.fromEntries(
      map.props.map((prop) => spotOf(regionId, prop)).filter(isHarvestNode).map((spotId) => [spotId, null]),
    );
    const land = resolveLand(map, regionId, { ...createGameState(), land: { cleared } });
    const exits = new Set(map.exits.map(tileKey));
    const leaks = [...reachableTiles(land)].filter((key) => {
      const [column, row] = key.split(',').map(Number);
      const isInside = column > 0 && row > 0 && column < map.columns - 1 && row < map.rows - 1;
      return !isInside && !exits.has(key);
    });
    assert.deepEqual(leaks, []);
  });

  test(`${name}: todo depósito tem um lado livre para trabalhar`, () => {
    map.props
      .filter(({ type }) => type in HARVESTABLES)
      .forEach(({ type, column, row }) => {
        const sides = [[1, 0], [-1, 0], [0, 1], [0, -1]];
        const isBeside = sides.some(([x, y]) => opened.has(tileKey({ column: column + x, row: row + y })));
        assert.ok(isBeside, `${type} ${column},${row}`);
      });
  });
}

test('cada nível tem mapa próprio, apresentação e paisagem diferente', () => {
  const scenery = DEEP_LEVEL_IDS.map((regionId) => {
    const { columns, rows, props, terrain } = mapOf(regionId);
    assert.ok(columns >= 56 && rows >= 40);
    assert.ok(REGIONS[regionId].welcome.length > 0 && REGIONS[regionId].isDark);
    assert.ok(terrain.flat().includes(Terrain.CAVE_WATER));
    return [...new Set(props.map(({ type }) => type))].sort().join();
  });
  assert.equal(new Set(scenery).size, DEEP_LEVEL_IDS.length);
});
