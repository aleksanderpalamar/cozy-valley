import assert from 'node:assert/strict';
import { test } from 'node:test';
import { REGIONS, RegionId, findExit, resolveArrival, resolveDestination } from '../src/domain/regions.js';
import { regionMapOf } from '../src/domain/regionMaps.js';
import { FIRST_DIVE, MOORING, PIER, SEABEDS, SEABED_IDS, isAtSea, isSubmerged, seabedBelow, toSeabed, toSurface } from '../src/domain/sea/seaPlaces.js';
import { isStandable } from '../src/domain/location.js';
import { reachableTiles, tileKey } from './support/reachableTiles.js';

const { BEACH, OPEN_SEA, SEA_SHALLOWS, SEA_DEEP } = RegionId;

test('o mar é feito de seis lugares desenhados, do raso ao fundo', () => {
  assert.equal(SEABED_IDS.length, 5);
  const depths = SEABED_IDS.map((regionId) => REGIONS[regionId].depth);
  assert.deepEqual(depths, depths.toSorted((a, b) => a - b));
  assert.equal(REGIONS[OPEN_SEA].depth, null);
  assert.equal(new Set(SEABED_IDS.map((regionId) => REGIONS[regionId].name)).size, 5);
  assert.deepEqual(SEABED_IDS.filter((regionId) => REGIONS[regionId].isDark), [SEA_DEEP]);
});

test('só o mar conta como mar, e a praia continua em terra firme', () => {
  assert.ok(isAtSea(OPEN_SEA) && !isSubmerged(OPEN_SEA));
  SEABED_IDS.forEach((regionId) => assert.ok(isSubmerged(regionId) && isAtSea(regionId)));
  [BEACH, RegionId.FARM, RegionId.CAVE].forEach((regionId) => assert.equal(isAtSea(regionId), false));
});

test('todo o fundo é desenhado com o mesmo tamanho que ocupa na superfície', () => {
  SEABED_IDS.forEach((regionId) => {
    const { columns, rows } = regionMapOf(regionId);
    assert.deepEqual([columns, rows], [SEABEDS[regionId].columns, SEABEDS[regionId].rows], regionId);
    const { column, row, columns: wide, rows: tall } = SEABEDS[regionId];
    const surface = regionMapOf(OPEN_SEA);
    assert.ok(column + wide <= surface.columns && row + tall <= surface.rows, regionId);
  });
});

test('nenhum pedaço da superfície fica em cima de dois fundos', () => {
  const taken = new Set();
  Object.values(SEABEDS).forEach(({ column, row, columns, rows }) => {
    for (let y = row; y < row + rows; y += 1) {
      for (let x = column; x < column + columns; x += 1) {
        assert.ok(!taken.has(`${x},${y}`), `${x},${y}`);
        taken.add(`${x},${y}`);
      }
    }
  });
});

test('subir e descer volta ao mesmo ponto', () => {
  SEABED_IDS.forEach((regionId) => {
    const spot = { column: 7, row: 9, facing: 'left' };
    const above = toSurface(regionId, spot);
    assert.equal(seabedBelow(above), regionId);
    assert.deepEqual(toSeabed(regionId, above), spot);
  });
  assert.equal(seabedBelow({ column: 0, row: 0 }), null);
});

test('passagens entre os fundos são de ida e volta, e chegam em chão livre', () => {
  SEABED_IDS.forEach((regionId) => {
    const map = regionMapOf(regionId);
    Object.keys(REGIONS[regionId].connections).forEach((exitId) => {
      const tile = map.exits.find((exit) => exit.exitId === exitId);
      assert.ok(tile, `${regionId} ${exitId}`);
      assert.equal(findExit(map, tile), exitId);
      assert.ok(reachableTiles(map).has(tileKey(tile)), `${regionId} ${exitId}`);
      const trip = resolveDestination(regionId, exitId);
      const back = resolveDestination(trip.regionId, trip.exitId);
      assert.deepEqual([back.regionId, back.exitId], [regionId, exitId]);
      const arrival = resolveArrival(regionMapOf(trip.regionId), trip);
      assert.ok(arrival, `${regionId} ${exitId}`);
    });
  });
});

test('píer, bote e primeiro mergulho ficam em lugares livres', () => {
  assert.ok(isStandable(regionMapOf(BEACH), PIER));
  assert.ok(isStandable(regionMapOf(OPEN_SEA), MOORING));
  assert.ok(isStandable(regionMapOf(SEA_SHALLOWS), FIRST_DIVE));
});
