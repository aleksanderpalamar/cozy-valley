import assert from 'node:assert/strict';
import { test } from 'node:test';
import { drawAt } from '../src/domain/climate/randomDraw.js';
import { Weather } from '../src/domain/climate/weatherConfig.js';
import { createGameState } from '../src/domain/gameState.js';
import { DEEP_LEVEL_IDS } from '../src/domain/cave/caveLevels.js';
import { isSubmerged } from '../src/domain/sea/seaPlaces.js';
import { RegionId } from '../src/domain/regions.js';
import { Bed } from '../src/domain/soundscape/ambientBeds.js';
import { createCallTimer } from '../src/domain/soundscape/callTimer.js';
import { NatureCall } from '../src/domain/soundscape/soundCues.js';
import { SILENT_SOUNDSCAPE, composeSoundscape } from '../src/domain/soundscape/soundscape.js';
import { SEASON_DAYS } from '../src/domain/time/calendar.js';
import { atTime } from '../src/domain/time/timeConfig.js';

const live = ({
  weather = Weather.SUNNY,
  regionId = RegionId.FARM,
  intensity = 1,
  season = 0,
  hour = 12,
  column = 14,
  row = 14,
  ...changes
} = {}) => {
  const state = createGameState();
  const day = state.calendar.firstDay + season * SEASON_DAYS;
  const plan = (planned) => ({ day: planned, blocks: [0, 1, 2].map(() => ({ weather, intensity })) });
  return {
    ...state,
    clock: { day, minutes: atTime(hour) },
    climate: { ...state.climate, today: plan(day), tomorrow: plan(day + 1) },
    location: { regionId, column, row, facing: 'down' },
    ...changes,
  };
};
const hear = (options) => composeSoundscape(live(options));
const paceOf = (options, call) => {
  const found = hear(options).calls.find((expected) => expected.call === call);
  return found === undefined ? 0 : 1 / found.every;
};

test('chuva leve e chuva forte são diferentes, e o céu limpo não chove', () => {
  const light = hear({ weather: Weather.RAIN, intensity: 0.4 }).beds;
  const heavy = hear({ weather: Weather.RAIN }).beds;
  const clear = hear().beds;
  assert.ok(light[Bed.DRIZZLE].level > 0.5 && light[Bed.DOWNPOUR].level === 0);
  assert.ok(heavy[Bed.DOWNPOUR].level > 0.9 && heavy[Bed.WIND].level > clear[Bed.WIND].level);
  assert.equal(clear[Bed.DRIZZLE].level, 0);
});

test('dentro de casa a chuva bate no telhado e, na gruta, não chega', () => {
  const rain = { weather: Weather.RAIN };
  assert.equal(hear(rain).beds[Bed.ROOF].level, 0);
  assert.ok(hear({ ...rain, regionId: RegionId.HOME }).beds[Bed.ROOF].level > 0.9);
  assert.equal(hear({ ...rain, regionId: RegionId.HOME }).shelter, 'indoors');
  const cave = hear({ ...rain, regionId: RegionId.CAVE });
  assert.equal(cave.beds[Bed.DRIZZLE].level + cave.beds[Bed.ROOF].level, 0);
  assert.equal(cave.beds[Bed.GROTTO].level, 1);
});

test('cada região tem a sua marca', () => {
  const river = hear({ regionId: RegionId.ROAD, column: 34, row: 14 }).beds;
  assert.ok(river[Bed.RIVER].level > 0.5 && river[Bed.RIVER].pan > 0);
  const lake = hear({ column: 22, row: 23 }).beds;
  assert.ok(lake[Bed.LAKE].level > 0.3 && lake[Bed.LAKE].pan < 0);
  assert.ok(hear({ regionId: RegionId.BEACH, column: 46, row: 20 }).beds[Bed.SEA].level > 0.7);
  assert.ok(hear({ regionId: RegionId.VILLAGE, column: 29, row: 24 }).beds[Bed.FOUNTAIN].level > 0.5);
  assert.ok(hear({ regionId: RegionId.RUINS }).beds[Bed.WIND].level > hear().beds[Bed.WIND].level);
  assert.equal(hear({ column: 40, row: 14 }).beds[Bed.LAKE].level, 0);
});

test('a primavera canta mais, o verão tem cigarras, o outono folhas e o inverno quase silêncio', () => {
  const birds = [0, 1, 2, 3].map((season) => paceOf({ season, hour: 9 }, NatureCall.SONGBIRD));
  assert.deepEqual(birds, birds.toSorted((first, second) => second - first));
  assert.ok(birds[3] < birds[0] / 4);
  assert.deepEqual([0, 1, 2, 3].map((season) => paceOf({ season }, NatureCall.CICADA) > 0), [false, true, false, false]);
  assert.deepEqual([0, 1, 2, 3].map((season) => paceOf({ season }, NatureCall.FALLING_LEAVES) > 0), [false, false, true, false]);
  assert.ok(hear({ season: 3 }).beds[Bed.LEAVES].level < 0.1);
});

test('os pássaros despertam ao amanhecer, e à noite vêm grilos e coruja', () => {
  assert.ok(paceOf({ hour: 6 }, NatureCall.DAWN_SONG) > 0);
  assert.equal(paceOf({ hour: 12 }, NatureCall.DAWN_SONG), 0);
  assert.equal(paceOf({ hour: 23 }, NatureCall.SONGBIRD), 0);
  [22, 1].forEach((hour) => {
    assert.ok(paceOf({ hour }, NatureCall.CRICKET) > 0, `${hour}h`);
    assert.ok(paceOf({ hour }, NatureCall.OWL) > 0, `${hour}h`);
  });
  assert.equal(paceOf({ hour: 12 }, NatureCall.CRICKET), 0);
  assert.equal(paceOf({ hour: 23, season: 3 }, NatureCall.CRICKET), 0);
});

test('a chuva cala os pássaros, e só a tempestade de verão troveja', () => {
  const rain = { weather: Weather.RAIN, hour: 9 };
  assert.ok(paceOf(rain, NatureCall.SONGBIRD) < paceOf({ hour: 9 }, NatureCall.SONGBIRD) / 3);
  assert.equal(paceOf(rain, NatureCall.THUNDER), 0);
  assert.ok(paceOf({ ...rain, season: 1 }, NatureCall.THUNDER) > 0);
  assert.equal(paceOf({ ...rain, season: 1, intensity: 0.5 }, NatureCall.THUNDER), 0);
});

test('as galinhas só cacarejam onde moram, de dia', () => {
  const homestead = {
    buildings: [{ buildingId: 'b1', kind: 'coop', column: 14, row: 14, feed: 0, storage: [] }],
    animals: [{ animalId: 'a1', speciesId: 'hen', homeId: 'b1' }],
    lastId: 2,
  };
  const inCoop = { regionId: RegionId.COOP, column: 5, row: 5, facing: 'down', buildingId: 'b1' };
  assert.equal(paceOf({}, NatureCall.HEN), 0);
  assert.ok(paceOf({ homestead }, NatureCall.HEN) > 0);
  assert.equal(paceOf({ homestead, hour: 23 }, NatureCall.HEN), 0);
  assert.equal(paceOf({ homestead, regionId: RegionId.VILLAGE }, NatureCall.HEN), 0);
  assert.ok(paceOf({ homestead, location: inCoop }, NatureCall.HEN) > 0);
  assert.equal(paceOf({ homestead, location: { ...inCoop, buildingId: 'b2' } }, NatureCall.HEN), 0);
});

test('a gruta tem sopro, gotas, água, cristais e eco, e nada da floresta', () => {
  const cave = { regionId: RegionId.CAVE, column: 27, row: 9 };
  const { beds, calls, echo } = hear(cave);
  assert.ok(beds[Bed.GROTTO].level > 0 && beds[Bed.FOUNTAIN].level > 0.3 && echo > 0.3);
  assert.ok(hear({ ...cave, column: 30, row: 25 }).beds[Bed.LAKE].level > 0.3);
  assert.deepEqual(calls.map(({ call }) => call).toSorted(), [NatureCall.CRACKLE, NatureCall.CRYSTAL, NatureCall.DRIP]);
  [0, 1, 2, 3].forEach((season) =>
    assert.equal(hear({ ...cave, season, hour: 22, weather: Weather.RAIN }).calls.length, 3),
  );
});

test('as lojas têm vida só enquanto abertas', () => {
  assert.ok(paceOf({ regionId: RegionId.CANTINA }, NatureCall.CROCKERY) > 0);
  assert.equal(paceOf({ regionId: RegionId.CANTINA, hour: 23 }, NatureCall.CROCKERY), 0);
});

test('todos os níveis ficam entre zero e um, em qualquer lugar, hora e estação', () => {
  Object.values(RegionId).forEach((regionId) =>
    Object.values(Weather).forEach((weather) =>
      [0, 1, 2, 3].forEach((season) =>
        [0, 6, 12, 20].forEach((hour) => {
          const { beds, calls } = hear({ regionId, weather, season, hour });
          Object.values(beds).forEach(({ level, pan }) =>
            assert.ok(level >= 0 && level <= 1 && Math.abs(pan) <= 1),
          );
          calls.forEach(({ every }) => assert.ok(Number.isFinite(every) && every >= 0.4));
        }),
      ),
    ),
  );
});

test('a chuva acalma a percussão, e a tempestade de verão a anima', () => {
  const pulseIn = (season, intensity) => hear({ weather: Weather.RAIN, season, intensity }).pulse;
  assert.ok(pulseIn(0, 1) < 1 && pulseIn(0, 1) >= 0.5);
  assert.ok(pulseIn(1, 1) > 1 && pulseIn(1, 1) <= 1.25);
  assert.ok(pulseIn(1, 0.5) < 1);
});

test('sem lugar definido, só a música toca', () => {
  assert.equal(composeSoundscape(live({ location: null })), SILENT_SOUNDSCAPE);
});

test('os chamados variam o intervalo e o lugar, e param com quem os fazia', () => {
  let index = 0;
  const timer = createCallTimer(() => drawAt(7, 1, (index += 1)));
  const listener = { column: 14, row: 14 };
  const { calls } = hear({ hour: 9 });
  const heard = [];
  for (let step = 0; step < 600; step += 1) {
    timer.advance(0.2, calls, listener).forEach((sound) => heard.push({ at: step * 0.2, ...sound }));
  }
  const birds = heard.filter(({ cue }) => cue === NatureCall.SONGBIRD);
  const gaps = birds.slice(1).map(({ at }, position) => (at - birds[position].at).toFixed(1));
  assert.ok(birds.length > 8 && birds.length < 60);
  assert.ok(new Set(gaps).size > 2 && new Set(birds.map(({ pan }) => pan)).size > 3);
  assert.ok(heard.every(({ level }) => level > 0 && level <= 1));
  assert.deepEqual(timer.advance(50, [], listener), []);
});

test('cada nível da gruta tem um som próprio, sem chuva, vento de fora nem bichos', () => {
  const voices = DEEP_LEVEL_IDS.map((regionId) => {
    const heard = hear({ regionId, column: 28, row: 34, season: 3, weather: Weather.RAIN });
    assert.ok(heard.beds[Bed.GROTTO].level > 0 && heard.echo > 0.5);
    assert.equal(heard.beds[Bed.WIND].level + heard.beds[Bed.LEAVES].level + heard.beds[Bed.DOWNPOUR].level, 0);
    assert.ok(heard.calls.some(({ call }) => call === NatureCall.DRIP));
    return heard.calls.map(({ call, every }) => `${call}:${every}`).join();
  });
  assert.equal(new Set(voices).size, DEEP_LEVEL_IDS.length);
});

test('gotas, ecos e ventos de caverna só existem na gruta', () => {
  const { DRIP, DEEP_DRIP, STONE_ECHO, PASSAGE_WIND } = NatureCall;
  const outside = Object.values(RegionId).filter((id) => id !== RegionId.CAVE && !DEEP_LEVEL_IDS.includes(id));
  outside.forEach((regionId) =>
    [12, 23].forEach((hour) => {
      const { calls, echo } = hear({ regionId, hour });
      assert.equal(echo > 0, isSubmerged(regionId), regionId);
      assert.ok(!calls.some(({ call }) => [DRIP, DEEP_DRIP, STONE_ECHO, PASSAGE_WIND].includes(call)), regionId);
    }),
  );
});
