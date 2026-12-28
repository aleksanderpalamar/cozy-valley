import assert from 'node:assert/strict';
import { test } from 'node:test';
import { Direction } from '../src/domain/direction.js';
import { findDoors, resolveTripArrival } from '../src/domain/doors.js';
import { createGameState } from '../src/domain/gameState.js';
import { resolveLand } from '../src/domain/land.js';
import { Prop } from '../src/domain/props.js';
import { REGIONS, RegionId, createRegionMap } from '../src/domain/regions.js';
import { StructureKind } from '../src/domain/structures.js';
import { Terrain } from '../src/domain/terrain.js';
import { reachableTiles, tileKey } from './support/reachableTiles.js';

const interiors = Object.values(RegionId).filter((regionId) => REGIONS[regionId].interior);
const buildingFor = Object.freeze({ [RegionId.SHED]: 'b1', [RegionId.COOP]: 'b2' });
const builtState = {
  ...createGameState(),
  homestead: {
    animals: [],
    lastId: 2,
    buildings: [
      { buildingId: 'b1', kind: StructureKind.SHED, column: 22, row: 26, storage: [], feed: 0 },
      { buildingId: 'b2', kind: StructureKind.COOP, column: 31, row: 26, storage: [], feed: 0 },
    ],
  },
};
const isUpstairs = (id) => REGIONS[id].interior.stairs[Prop.FLOOR_HATCH] !== undefined;
const entered = interiors.filter((id) => !isUpstairs(id));
const mapOf = (regionId) => resolveLand(createRegionMap(regionId).map, regionId, builtState);
const doorsOf = (regionId) => findDoors(regionId, mapOf(regionId), buildingFor[regionId]);
const destinationsOf = (regionId) =>
  doorsOf(regionId).map(({ destination }) => destination.regionId);

test('a casa, as construções da fazenda, as casas da vila, o farol e as tendas têm interiores próprios', () => {
  assert.deepEqual(destinationsOf(RegionId.FARM), [RegionId.HOME, RegionId.SHED, RegionId.COOP]);
  assert.deepEqual(destinationsOf(RegionId.ROAD), []);
  assert.equal(new Set(destinationsOf(RegionId.VILLAGE)).size, 5);
  assert.deepEqual(
    [RegionId.FARM, RegionId.VILLAGE, RegionId.BEACH, RegionId.RUINS, RegionId.CAVE].flatMap(destinationsOf).sort(),
    [...entered].sort(),
  );
  assert.equal(new Set(interiors.map((id) => REGIONS[id].rows.join())).size, interiors.length);
});

for (const regionId of interiors) {
  const { name } = REGIONS[regionId];

  test(`${name}: mapa válido, fechado e todo alcançável`, () => {
    assert.equal(createRegionMap(regionId).ok, true);
    const map = mapOf(regionId);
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

  if (isUpstairs(regionId)) continue;

  test(`${name}: entra virado para dentro e sai diante da mesma porta`, () => {
    const [exit, ...flights] = doorsOf(regionId);
    assert.equal(flights.length, Object.keys(REGIONS[regionId].interior.stairs).length);
    const outside = exit.destination.regionId;
    const entrance = doorsOf(outside).find(({ doorId }) => doorId === exit.destination.doorId);
    assert.equal(entrance.destination.regionId, regionId);
    assert.equal(entrance.destination.doorId, exit.doorId);
    assert.equal(entrance.destination.buildingId, buildingFor[regionId]);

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
