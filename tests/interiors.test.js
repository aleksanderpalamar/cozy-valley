import assert from 'node:assert/strict';
import { test } from 'node:test';
import { Direction } from '../src/domain/direction.js';
import { findDoors, resolveTripArrival } from '../src/domain/doors.js';
import { REGIONS, RegionId, createRegionMap } from '../src/domain/regions.js';
import { Terrain } from '../src/domain/terrain.js';
import { reachableTiles, tileKey } from './support/reachableTiles.js';

const outdoors = [RegionId.FARM, RegionId.ROAD, RegionId.VILLAGE];
const interiors = Object.values(RegionId).filter((regionId) => !outdoors.includes(regionId));
const mapOf = (regionId) => createRegionMap(regionId).map;
const doorsOf = (regionId) => findDoors(regionId, mapOf(regionId));
const destinationsOf = (regionId) =>
  doorsOf(regionId).map(({ destination }) => destination.regionId);

test('a casa da fazenda e as cinco casas da vila têm interiores próprios', () => {
  assert.deepEqual(destinationsOf(RegionId.FARM), [RegionId.HOME]);
  assert.deepEqual(destinationsOf(RegionId.ROAD), []);
  assert.equal(new Set(destinationsOf(RegionId.VILLAGE)).size, 5);
  assert.deepEqual(
    [...destinationsOf(RegionId.FARM), ...destinationsOf(RegionId.VILLAGE)].sort(),
    [...interiors].sort(),
  );
  assert.equal(new Set(interiors.map((id) => REGIONS[id].rows.join())).size, interiors.length);
});

for (const regionId of interiors) {
  const { name } = REGIONS[regionId];

  test(`${name}: mapa válido, fechado e todo alcançável`, () => {
    const { ok, map } = createRegionMap(regionId);
    assert.equal(ok, true);
    const reachable = reachableTiles(map);
    map.terrain.forEach((tiles, row) =>
      tiles.forEach((terrain, column) => {
        const isSolid = map.solid[row][column];
        if (terrain !== Terrain.FLOOR) assert.equal(isSolid, true);
        if (!isSolid) assert.ok(reachable.has(tileKey({ column, row })), `${column},${row}`);
      }),
    );
    assert.ok(map.props.length >= 10);
  });

  test(`${name}: entra virado para dentro e sai diante da mesma porta`, () => {
    const [exit, ...others] = doorsOf(regionId);
    assert.equal(others.length, 0);
    const outside = exit.destination.regionId;
    const entrance = doorsOf(outside).find(({ doorId }) => doorId === exit.destination.doorId);
    assert.deepEqual(entrance.destination, { regionId, doorId: exit.doorId });

    const inside = resolveTripArrival(regionId, mapOf(regionId), entrance.destination);
    const back = resolveTripArrival(outside, mapOf(outside), exit.destination);
    assert.equal(inside.facing, Direction.UP);
    assert.equal(back.facing, Direction.DOWN);
    [
      [regionId, inside],
      [outside, back],
    ].forEach(([id, arrival]) => {
      const { solid } = mapOf(id);
      const columns = [Math.floor(arrival.column), Math.ceil(arrival.column)];
      columns.forEach((column) => assert.equal(solid[arrival.row][column], false));
    });
  });
}
