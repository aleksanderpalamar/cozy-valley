import assert from 'node:assert/strict';
import { test } from 'node:test';
import { Direction } from '../src/domain/direction.js';
import {
  ExitId,
  REGIONS,
  RegionId,
  findExit,
  resolveArrival,
  resolveDestination,
} from '../src/domain/regions.js';
import { Terrain } from '../src/domain/terrain.js';
import { createWorldMap } from '../src/domain/worldMap.js';
import { reachableTiles, tileKey } from './support/reachableTiles.js';

const { FARM, ROAD, VILLAGE } = RegionId;
const mapOf = (regionId) => createWorldMap(REGIONS[regionId].rows).map;
const regionIds = Object.values(RegionId);
const exitIdsOf = (map) => [...new Set(map.exits.map(({ exitId }) => exitId))].sort();

test('a estrada fica entre a fazenda e a vila, nos dois sentidos', () => {
  const step = (regionId, exitId) => resolveDestination(regionId, exitId);

  assert.deepEqual(step(FARM, ExitId.EAST), { regionId: ROAD, exitId: ExitId.WEST });
  assert.deepEqual(step(ROAD, ExitId.EAST), { regionId: VILLAGE, exitId: ExitId.WEST });
  assert.deepEqual(step(VILLAGE, ExitId.WEST), { regionId: ROAD, exitId: ExitId.EAST });
  assert.deepEqual(step(ROAD, ExitId.WEST), { regionId: FARM, exitId: ExitId.EAST });
  assert.equal(step(FARM, ExitId.WEST), null);
});

test('cada mapa é válido e só tem as saídas ligadas a outra região', () => {
  assert.deepEqual(
    regionIds.map((regionId) => createWorldMap(REGIONS[regionId].rows).ok),
    [true, true, true],
  );
  assert.deepEqual(exitIdsOf(mapOf(FARM)), [ExitId.EAST]);
  assert.deepEqual(exitIdsOf(mapOf(ROAD)), [ExitId.EAST, ExitId.WEST]);
  assert.deepEqual(exitIdsOf(mapOf(VILLAGE)), [ExitId.WEST]);
});

for (const regionId of regionIds) {
  test(`${REGIONS[regionId].name}: a borda só pode ser alcançada pelas saídas`, () => {
    const map = mapOf(regionId);
    const exits = new Set(map.exits.map(tileKey));
    const leaks = [...reachableTiles(map)].filter((key) => {
      const [column, row] = key.split(',').map(Number);
      const isBorder =
        column === 0 || row === 0 || column === map.columns - 1 || row === map.rows - 1;
      return isBorder && !exits.has(key);
    });

    assert.deepEqual(leaks, []);
  });

  test(`${REGIONS[regionId].name}: chega dentro do mapa, virado para o interior`, () => {
    const map = mapOf(regionId);
    const reachable = reachableTiles(map);

    exitIdsOf(map).forEach((exitId) => {
      const arrival = resolveArrival(map, exitId);
      const isWest = exitId === ExitId.WEST;
      assert.equal(arrival.facing, isWest ? Direction.RIGHT : Direction.LEFT);
      assert.equal(findExit(map, arrival), null);
      assert.ok(reachable.has(tileKey(arrival)));
      assert.ok(isWest ? arrival.column < 6 : arrival.column >= map.columns - 6);
    });
  });

  test(`${REGIONS[regionId].name}: caminhos, praça e saídas são alcançáveis`, () => {
    const map = mapOf(regionId);
    const reachable = reachableTiles(map);
    const isolated = map.terrain.flatMap((tiles, row) =>
      tiles.flatMap((terrain, column) =>
        [Terrain.SOIL, Terrain.PATH, Terrain.COBBLE].includes(terrain) &&
        !map.solid[row][column] &&
        !reachable.has(tileKey({ column, row }))
          ? [tileKey({ column, row })]
          : [],
      ),
    );

    assert.deepEqual(isolated, []);
  });
}

test('sem saída de origem, começa no ponto inicial do mapa', () => {
  const map = mapOf(FARM);

  assert.deepEqual(resolveArrival(map, null), { ...map.spawn, facing: Direction.DOWN });
});

test('a vila é maior que a anterior e a estrada exige um percurso longo', () => {
  const village = mapOf(VILLAGE);
  const road = mapOf(ROAD);

  assert.ok(village.columns > 48 && village.rows > 36);
  assert.ok(road.columns >= 64);
});

test('só a fazenda tem terra de cultivo', () => {
  const hasSoil = (regionId) => mapOf(regionId).terrain.flat().includes(Terrain.SOIL);

  assert.deepEqual([FARM, ROAD, VILLAGE].map(hasSoil), [true, false, false]);
});
