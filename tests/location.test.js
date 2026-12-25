import assert from 'node:assert/strict';
import { test } from 'node:test';
import { Direction } from '../src/domain/direction.js';
import { resolveTripArrival } from '../src/domain/doors.js';
import { REGIONS, RegionId, createRegionMap } from '../src/domain/regions.js';

const arriveAt = (regionId, resumeAt) =>
  resolveTripArrival(regionId, createRegionMap(regionId).map, { regionId, resumeAt });

test('retoma a posição exata onde a personagem parou', () => {
  const { map } = createRegionMap(RegionId.FARM);
  const resumeAt = { column: map.spawn.column + 0.25, row: map.spawn.row - 0.3, facing: Direction.LEFT };
  assert.deepEqual(arriveAt(RegionId.FARM, resumeAt), resumeAt);
});

test('posição dentro de obstáculo ou fora do mapa volta ao ponto inicial da região', () => {
  Object.keys(REGIONS).forEach((regionId) => {
    const { map } = createRegionMap(regionId);
    const row = map.solid.findIndex((cells) => cells.includes(true));
    const column = map.solid[row].indexOf(true);
    for (const [x, y] of [[column, row], [-5, 3], [9999, 9999]]) {
      const arrival = arriveAt(regionId, { column: x, row: y - 13 / 16, facing: Direction.UP });
      assert.deepEqual(arrival, { ...map.spawn, facing: Direction.DOWN });
    }
  });
});
