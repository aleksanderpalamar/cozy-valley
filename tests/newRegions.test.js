import assert from 'node:assert/strict';
import { test } from 'node:test';
import { findDoors } from '../src/domain/doors.js';
import {
  ExitId,
  REGIONS,
  RegionId,
  createRegionMap,
  findExit,
  resolveArrival,
  resolveDestination,
} from '../src/domain/regions.js';
import { reachableTiles, tileKey } from './support/reachableTiles.js';

const { ROAD, VILLAGE, RUINS, CAVE, BEACH } = RegionId;
const newRegions = [RUINS, CAVE, BEACH];
const mapOf = (regionId) => createRegionMap(regionId).map;
const exitIdsOf = (map) => [...new Set(map.exits.map(({ exitId }) => exitId))].sort();

const OWN_DOORS = Object.freeze({
  [RegionId.RUINS]: [RegionId.RUINS_TENT],
  [RegionId.CAVE]: [RegionId.CAVE_TENT],
  [RegionId.BEACH]: [RegionId.LIGHTHOUSE],
});

test('ruínas, gruta e praia formam um circuito entre a estrada e a vila', () => {
  const steps = [
    [ROAD, ExitId.NORTH, RUINS, ExitId.SOUTH],
    [RUINS, ExitId.NORTH, CAVE, ExitId.SOUTH],
    [CAVE, ExitId.EAST, BEACH, ExitId.NORTH],
    [BEACH, ExitId.WEST, VILLAGE, ExitId.EAST],
  ];
  steps.forEach(([from, exitId, to, arrivalId]) => {
    assert.equal(resolveDestination(from, exitId).regionId, to);
    assert.equal(resolveDestination(from, exitId).exitId, arrivalId);
    assert.equal(resolveDestination(to, arrivalId).regionId, from);
    assert.equal(resolveDestination(to, arrivalId).exitId, exitId);
  });
});

test('toda saída desenhada nos mapas tem ligação, e toda ligação tem saída', () => {
  Object.values(RegionId).forEach((regionId) =>
    assert.deepEqual(
      exitIdsOf(mapOf(regionId)),
      Object.keys(REGIONS[regionId].connections).sort(),
      regionId,
    ),
  );
});

for (const regionId of [ROAD, VILLAGE, ...newRegions]) {
  const { name } = REGIONS[regionId];
  const map = mapOf(regionId);
  const reachable = reachableTiles(map);

  test(`${name}: a borda só é alcançada pelas saídas`, () => {
    const exits = new Set(map.exits.map(tileKey));
    const leaks = [...reachable].filter((key) => {
      const [column, row] = key.split(',').map(Number);
      const isInside =
        column > 0 && row > 0 && column < map.columns - 1 && row < map.rows - 1;
      return !isInside && !exits.has(key);
    });
    assert.deepEqual(leaks, []);
  });

  test(`${name}: cada chegada fica longe da saída e dá acesso ao mapa todo`, () => {
    exitIdsOf(map).forEach((exitId) => {
      const arrival = resolveArrival(map, exitId);
      assert.equal(findExit(map, arrival), null);
      assert.ok(reachable.has(tileKey(arrival)), exitId);
    });
    map.exits.forEach((exit) => assert.ok(reachable.has(tileKey(exit)), tileKey(exit)));
  });
}

test('cada região nova tem mapa amplo, apresentação e identidade próprias', () => {
  const grounds = newRegions.map((regionId) => {
    const { columns, rows, props, terrain } = mapOf(regionId);
    assert.ok(columns >= 56 && rows >= 40);
    assert.ok(new Set(props.map(({ type }) => type)).size >= 10);
    assert.ok(REGIONS[regionId].welcome.length > 0);
    const doors = findDoors(regionId, mapOf(regionId)).map(({ doorId }) => doorId);
    assert.deepEqual(doors, OWN_DOORS[regionId] ?? []);
    return [...new Set(terrain.flat())].sort().join();
  });
  assert.equal(new Set(grounds).size, newRegions.length);
});
