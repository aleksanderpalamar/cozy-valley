import assert from 'node:assert/strict';
import { test } from 'node:test';
import { findDoors } from '../src/domain/doors.js';
import { locateNpc } from '../src/domain/npcDay.js';
import { NpcId } from '../src/domain/npcs.js';
import { OPENING_HOURS, describeClosure, isOpenAt } from '../src/domain/openingHours.js';
import { regionMapOf } from '../src/domain/regionMaps.js';
import { RegionId } from '../src/domain/regions.js';
import { atTime } from '../src/domain/time/timeConfig.js';

const at = (...time) => ({ day: 1, minutes: atTime(...time) });

test('toda casa da vila tem horário; a casa e as construções da fazenda ficam sempre abertas', () => {
  const doors = findDoors(RegionId.VILLAGE, regionMapOf(RegionId.VILLAGE));
  assert.deepEqual(
    doors.map(({ destination }) => destination.regionId).sort(),
    Object.keys(OPENING_HOURS).sort(),
  );
  [RegionId.HOME, RegionId.SHED, RegionId.COOP, RegionId.VILLAGE].forEach((regionId) =>
    assert.equal(isOpenAt(regionId, at(3)), true),
  );
});

test('abre na hora certa e fecha na hora certa', () => {
  const { opensAt, closesAt } = OPENING_HOURS[RegionId.EMPORIUM];
  const isOpen = (minutes) => isOpenAt(RegionId.EMPORIUM, { day: 1, minutes });
  assert.deepEqual([opensAt - 0.1, opensAt, closesAt - 0.1, closesAt].map(isOpen), [
    false,
    true,
    true,
    false,
  ]);
});

test('fechado, diz quando volta a abrir', () => {
  assert.equal(describeClosure(RegionId.EMPORIUM, at(22)), 'abre amanhã às 08:00');
  assert.equal(describeClosure(RegionId.EMPORIUM, at(6)), 'abre às 08:00');
});

test('durante todo o expediente do empório o Bento está em algum lugar da vila', () => {
  const { opensAt, closesAt } = OPENING_HOURS[RegionId.EMPORIUM];
  for (let minutes = opensAt; minutes < closesAt; minutes += 30) {
    const place = locateNpc(NpcId.BENTO, { routines: {}, clock: { day: 1, minutes } });
    assert.ok([RegionId.VILLAGE, RegionId.EMPORIUM].includes(place), String(minutes));
  }
});
