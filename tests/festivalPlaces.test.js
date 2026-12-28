import assert from 'node:assert/strict';
import { test } from 'node:test';
import { Weather } from '../src/domain/climate/weatherConfig.js';
import {
  dressRegion,
  listFestivePieces,
  listStations,
} from '../src/domain/festival/decoration.js';
import { listCoveredTiles } from '../src/domain/festival/layouts/pieces.js';
import { finishWork } from '../src/domain/festival/editions.js';
import { currentFestival } from '../src/domain/festival/festivalClock.js';
import { ActivityId, FestivalId, KEEPSAKE_STATION } from '../src/domain/festival/festivalIds.js';
import { FESTIVALS } from '../src/domain/festival/festivals.js';
import { venueOf } from '../src/domain/festival/festivalVenue.js';
import { takeKeepsake } from '../src/domain/festival/keepsakes.js';
import { bouquet } from '../src/domain/minigames/bouquet.js';
import { findHabits } from '../src/domain/habits.js';
import { advanceNpc, isAtHome, placeNpc } from '../src/domain/npcDay.js';
import { routeOf } from '../src/domain/npcAgenda.js';
import { tileAt } from '../src/domain/npcRoutine.js';
import { NpcId } from '../src/domain/npcs.js';
import { RegionId } from '../src/domain/regionIds.js';
import { regionMapOf } from '../src/domain/regionMaps.js';
import { advanceClock } from '../src/domain/time/clock.js';
import { tileKey } from '../src/domain/tiles.js';
import { festivalDay, floodTiles, withForecast } from './support/festivalScenario.js';

const REGIONS = [RegionId.VILLAGE, RegionId.BEACH, RegionId.CANTINA, RegionId.HOME];
const STEP_MS = 500;

const listSettings = () =>
  Object.keys(FESTIVALS).flatMap((festivalId) =>
    [Weather.SUNNY, Weather.RAIN]
      .filter((weather) => festivalId !== FestivalId.LIGHTS || weather !== Weather.RAIN)
      .map((weather) => ({ festivalId, weather })),
  );

const at = ({ festivalId, weather }, details) =>
  withForecast(festivalDay(festivalId, details), weather);

const midOf = ({ festivalId }) => (FESTIVALS[festivalId].opensAt + FESTIVALS[festivalId].closesAt) / 120;

test('fora da preparação e da festa, nenhum mapa muda', () => {
  listSettings().forEach((setting) => {
    [{ offset: -2 }, { offset: 0, hour: 21 }, { offset: 1 }].forEach((details) => {
      const state = at(setting, details);
      REGIONS.forEach((regionId) => {
        const map = regionMapOf(regionId);
        assert.equal(dressRegion(map, regionId, state), map);
        assert.deepEqual(listStations(state, regionId), []);
      });
    });
  });
});

test('a decoração não cobre nada do mapa e deixa tudo alcançável', () => {
  listSettings().forEach((setting) => {
    const state = at(setting, { hour: midOf(setting) });
    REGIONS.forEach((regionId) => {
      const map = regionMapOf(regionId);
      const dressed = dressRegion(map, regionId, state);
      const occupied = new Set(map.props.map(tileKey));
      const pieces = listFestivePieces(state, regionId);
      assert.equal(new Set(pieces.map(tileKey)).size, pieces.length, regionId);
      pieces.forEach((piece) =>
        listCoveredTiles(piece).forEach((tile) => {
          const label = `${setting.festivalId} ${piece.type} ${tileKey(tile)}`;
          assert.equal(occupied.has(tileKey(tile)), false, label);
          if (piece.isSolid) assert.equal(map.solid[tile.row][tile.column], false, label);
        }),
      );
      if (pieces.length === 0) return;
      const start = map.exits[0] ?? { column: 17, row: 18 };
      const before = floodTiles(map.solid, start);
      const after = floodTiles(dressed.solid, start);
      const blocked = new Set(pieces.filter(({ isSolid }) => isSolid).flatMap(listCoveredTiles).map(tileKey));
      assert.equal(before.size - after.size, blocked.size, `${setting.festivalId} ${regionId}`);
    });
  });
});

test('toda atividade e a mesa de lembranças têm lugar, na praça ou no abrigo', () => {
  listSettings().forEach((setting) => {
    const state = at(setting, { hour: midOf(setting) });
    const stations = REGIONS.flatMap((regionId) => listStations(state, regionId)).map(({ stationId }) => stationId);
    assert.deepEqual(
      stations.sort(),
      [...FESTIVALS[setting.festivalId].activities, KEEPSAKE_STATION].sort(),
    );
  });
});

const spendDay = (setting, npcId) => {
  let state = at(setting, { offset: -1, hour: 12 });
  let npc = placeNpc(npcId, state.clock, findHabits(state));
  const seen = { attended: false, collisions: new Set(), outside: 0 };
  const solids = new Map();
  const isBlocked = (regionId, tile) => {
    const phase = currentFestival(state)?.phase ?? 'none';
    const key = `${phase}-${regionId}`;
    if (!solids.has(key)) solids.set(key, dressRegion(regionMapOf(regionId), regionId, state).solid);
    return solids.get(key)[tile.row][tile.column] && !regionMapOf(regionId).solid[tile.row][tile.column];
  };
  const endsAt = state.clock.day + 2;
  let habits = findHabits(state);
  let minute = -1;
  while (state.clock.day < endsAt || state.clock.minutes < 720) {
    const clock = advanceClock(state.clock, STEP_MS);
    if (clock.day !== state.clock.day) state = withForecast({ ...state, clock }, setting.weather);
    else state = { ...state, clock };
    if (Math.floor(clock.minutes / 10) !== minute) {
      minute = Math.floor(clock.minutes / 10);
      habits = findHabits(state);
    }
    const { regionId } = npc;
    npc = advanceNpc(
      npc,
      clock,
      STEP_MS,
      { visitor: null, isSolid: ({ column, row }) => regionMapOf(regionId).solid[row][column] },
      habits,
    );
    if (isBlocked(npc.regionId, tileAt(npc))) seen.collisions.add(`${npc.regionId} ${tileKey(tileAt(npc))}`);
    const current = currentFestival(state);
    const isOpen = current?.phase === 'open';
    if (isOpen && npc.mode === 'settled' && npc.regionId === venueOf(state, current).regionId && !isAtHome(npc)) {
      const isGathered =
        npc.route === routeOf(npcId, npc.blockIndex, habits) &&
        npc.route !== routeOf(npcId, npc.blockIndex, []);
      seen.attended = seen.attended || isGathered;
    }
  }
  return { ...seen, npc, isBack: npc.route === routeOf(npcId, npc.blockIndex, habits) || npc.mode === 'commuting', habits };
};

const EXPECTED_GUESTS = Object.freeze({
  [FestivalId.FIRST_FLOWERS]: 6,
  [FestivalId.SUN_ARRIVAL]: 7,
  [FestivalId.HARVEST]: 7,
  [FestivalId.LIGHTS]: 8,
});

listSettings().forEach((setting) => {
  test(`moradores chegam, circulam e voltam: ${setting.festivalId}, ${setting.weather}`, () => {
    const days = Object.values(NpcId).map((npcId) => ({ npcId, ...spendDay(setting, npcId) }));
    days.forEach(({ npcId, collisions, isBack, habits }) => {
      assert.deepEqual([...collisions], [], npcId);
      assert.equal(isBack, true, npcId);
      assert.ok(habits.every(({ when }) => when.festival === undefined));
    });
    const guests = days.filter(({ attended }) => attended).map(({ npcId }) => npcId);
    assert.ok(guests.length >= EXPECTED_GUESTS[setting.festivalId], guests.join());
  });
});

test('o que a pessoa fez aparece na festa, e as lembranças ficam em casa, uma de cada', () => {
  const state = at({ festivalId: FestivalId.FIRST_FLOWERS, weather: Weather.SUNNY }, { hour: 12 });
  const made = finishWork(state, ActivityId.BOUQUET, bouquet.start(0));
  const types = (next) => dressRegion(regionMapOf(RegionId.VILLAGE), RegionId.VILLAGE, next).props.map(({ type }) => type);
  assert.deepEqual(types(made).length, types(state).length);
  const kept = takeKeepsake(made).state;
  const home = listFestivePieces(kept, RegionId.HOME);
  assert.deepEqual(home.map(({ type }) => type), [FESTIVALS[FestivalId.FIRST_FLOWERS].keepsake]);
});
