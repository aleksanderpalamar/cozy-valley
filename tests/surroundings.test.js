import assert from 'node:assert/strict';
import { test } from 'node:test';
import { createGameState } from '../src/domain/gameState.js';
import { RegionId } from '../src/domain/regions.js';
import { hearSurroundings } from '../src/domain/soundscape/surroundings.js';
import { Weather } from '../src/domain/climate/weatherConfig.js';
import { atTime } from '../src/domain/time/timeConfig.js';
import { SEASON_DAYS } from '../src/domain/time/calendar.js';

const live = (weather, { regionId = RegionId.FARM, intensity = 1, season = 0 } = {}) => {
  const state = createGameState();
  const day = state.calendar.firstDay + season * SEASON_DAYS;
  const plan = (planned) => ({ day: planned, blocks: [0, 1, 2].map(() => ({ weather, intensity })) });
  return {
    ...state,
    clock: { day, minutes: atTime(12) },
    climate: { ...state.climate, today: plan(day), tomorrow: plan(day + 1) },
    location: { regionId, column: 5, row: 5, facing: 'down' },
  };
};

test('céu limpo é silencioso, chuva soa e neve traz só um vento leve', () => {
  assert.deepEqual(hearSurroundings(live(Weather.SUNNY)), { rain: 0, wind: 0, pulse: 1 });
  const rain = hearSurroundings(live(Weather.RAIN));
  const snow = hearSurroundings(live(Weather.SNOW, { season: 3 }));
  assert.ok(rain.rain > 0.9 && rain.wind > 0);
  assert.equal(snow.rain, 0);
  assert.ok(snow.wind > 0 && snow.wind < 0.6);
});

test('dentro de casa o tempo chega abafado, e na gruta quase não chega', () => {
  const outside = hearSurroundings(live(Weather.RAIN)).rain;
  const inside = hearSurroundings(live(Weather.RAIN, { regionId: RegionId.HOME })).rain;
  const cave = hearSurroundings(live(Weather.RAIN, { regionId: RegionId.CAVE })).rain;
  assert.ok(cave < inside && inside < outside);
  assert.ok(cave > 0);
});

test('a chuva acalma a percussão, e a tempestade de verão a anima', () => {
  const pulseIn = (season, intensity) => hearSurroundings(live(Weather.RAIN, { season, intensity })).pulse;
  assert.ok(pulseIn(0, 1) < 1 && pulseIn(0, 1) >= 0.5);
  assert.ok(pulseIn(1, 1) > 1 && pulseIn(1, 1) <= 1.25);
  assert.ok(pulseIn(1, 0.5) < 1);
});

test('sem lugar definido, só a música toca', () => {
  assert.deepEqual(hearSurroundings({ ...live(Weather.RAIN), location: null }), { rain: 0, wind: 0, pulse: 1 });
});
