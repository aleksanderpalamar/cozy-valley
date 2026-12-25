import assert from 'node:assert/strict';
import { test } from 'node:test';
import { CLEAR_AIR, airIn, readAir } from '../src/domain/climate/atmosphere.js';
import { advanceClimate, blockAt, createClimate, weatherOf } from '../src/domain/climate/climate.js';
import { planDay } from '../src/domain/climate/dayWeather.js';
import { describeForecast } from '../src/domain/climate/forecast.js';
import { MAX_SEED, createSeed } from '../src/domain/climate/randomDraw.js';
import {
  BLOCKS_PER_DAY,
  NEARBY_WEATHER,
  SEASON_WEATHER,
  Weather,
} from '../src/domain/climate/weatherConfig.js';
import { createGameState } from '../src/domain/gameState.js';
import { RegionId } from '../src/domain/regions.js';
import { SEASON_DAYS, Season, createCalendar, dateOf } from '../src/domain/time/calendar.js';
import { passTime } from '../src/domain/time/passTime.js';
import { DAY_MINUTES, GAME_HOUR, atTime } from '../src/domain/time/timeConfig.js';

const calendar = createCalendar();
const SEASONS = Object.values(Season);
const firstDayOf = (season) => 1 + SEASONS.indexOf(season) * SEASON_DAYS;
const planSeason = (season, seeds) =>
  Array.from({ length: seeds }, (_, seed) =>
    Array.from({ length: SEASON_DAYS }, (_day, index) =>
      planDay({ seed, calendar, day: firstDayOf(season) + index }),
    ),
  ).flat();
const calmDay = (day, ...weathers) => ({
  day,
  blocks: weathers.map((weather) => ({ weather, intensity: 0.8 })),
});
const { SUNNY, CLOUDY, RAIN, SNOW, FOG, PARTLY_CLOUDY } = Weather;
const rainyClimate = {
  seed: 1,
  today: calmDay(1, SUNNY, RAIN, CLOUDY),
  tomorrow: calmDay(2, SNOW, SUNNY, SUNNY),
};

test('a mesma semente dá sempre o mesmo tempo, e sementes diferentes dão outro', () => {
  const plan = (seed) => Array.from({ length: 60 }, (_, day) => planDay({ seed, calendar, day }));
  assert.deepEqual(plan(42), plan(42));
  assert.notDeepEqual(plan(42), plan(43));
  assert.ok([0, 0.5, 0.999999].map((value) => createSeed(() => value)).every((seed) => seed >= 0 && seed <= MAX_SEED));
});

test('cada estação só tem o tempo que combina com ela, perto das chances configuradas', () => {
  SEASONS.forEach((season) => {
    const days = planSeason(season, 60);
    const chances = SEASON_WEATHER[season];
    const total = Object.values(chances).reduce((sum, chance) => sum + chance, 0);
    days.forEach(({ blocks }) =>
      blocks.forEach(({ weather, intensity }) => {
        assert.ok(weather in chances, `${weather} em ${season}`);
        assert.ok(intensity >= 0.4 && intensity <= 1);
      }),
    );
    const mainOf = ({ blocks }) => (blocks[0].weather === FOG ? FOG : blocks[1].weather);
    [RAIN, SNOW, SUNNY].forEach((weather) => {
      const share = days.filter((day) => mainOf(day) === weather).length / days.length;
      assert.ok(Math.abs(share - (chances[weather] ?? 0) / total) < 0.06, `${weather} em ${season}: ${share}`);
    });
  });
});

test('dentro do dia o tempo só muda para um vizinho', () => {
  SEASONS.flatMap((season) => planSeason(season, 20)).forEach(({ blocks }) => {
    const main = blocks[0].weather === FOG ? FOG : blocks[1].weather;
    const allowed = [main, ...NEARBY_WEATHER[main]];
    blocks.forEach(({ weather }) => assert.ok(allowed.includes(weather), `${main} → ${weather}`));
  });
});

test('o céu muda devagar: nenhum minuto dá um salto, nem na virada do dia', () => {
  let { climate } = createGameState({ seed: 77 });
  let previous = readAir(climate, { minutes: 0 });
  for (let day = 1; day <= 120; day += 1) {
    climate = advanceClimate(climate, calendar, day);
    for (let minutes = 0; minutes < DAY_MINUTES; minutes += 1) {
      const air = readAir(climate, { minutes });
      Object.keys(air).forEach((key) => {
        assert.ok(Math.abs(air[key] - previous[key]) < 0.02, `${key} no dia ${day}, ${minutes}`);
        assert.ok(air[key] >= 0 && air[key] <= 1);
      });
      previous = air;
    }
  }
});

test('o tempo troca de nome no meio da transição', () => {
  const at = (hours, minutes = 0) => blockAt(rainyClimate, { minutes: atTime(hours, minutes) }).weather;
  assert.deepEqual([at(7, 29), at(7, 30), at(15, 29), at(15, 30)], [SUNNY, RAIN, RAIN, CLOUDY]);
  assert.deepEqual([at(23, 29), at(23, 30)], [CLOUDY, SNOW]);
});

test('amanhã cumpre a previsão de hoje, e recarregar não muda nada', () => {
  let state = createGameState({ seed: 9 });
  for (let day = 0; day < 40; day += 1) {
    const { tomorrow } = state.climate;
    const reloaded = structuredClone(state);
    state = passTime(state, 24 * GAME_HOUR);
    assert.deepEqual(state.climate.today, tomorrow);
    assert.deepEqual(passTime(reloaded, 24 * GAME_HOUR).climate, state.climate);
    assert.equal(state.climate.today.blocks.length, BLOCKS_PER_DAY);
  }
});

test('pular vários dias chega ao mesmo clima que esperar um por um', () => {
  const start = createClimate({ seed: 5, calendar, day: 1 });
  let slow = start;
  for (let day = 2; day <= 90; day += 1) slow = advanceClimate(slow, calendar, day);
  assert.deepEqual(advanceClimate(start, calendar, 90), slow);
  assert.equal(advanceClimate(slow, calendar, 90), slow);
});

test('o primeiro dia de uma partida é sempre de sol', () => {
  [0, 1, 2, MAX_SEED].forEach((seed) =>
    assert.equal(weatherOf(createGameState({ seed })), SUNNY),
  );
});

test('todos os lugares dividem o mesmo céu, cada um do seu jeito', () => {
  const clock = { day: 1, minutes: atTime(12) };
  const rainIn = (regionId) => airIn(regionId, { climate: rainyClimate, clock }).rain;
  assert.equal(rainIn(RegionId.FARM), 0.8);
  assert.equal(rainIn(RegionId.VILLAGE), 0.8);
  assert.ok(rainIn(RegionId.RUINS) > 0 && rainIn(RegionId.RUINS) < 0.8);
  const snowy = { climate: { ...rainyClimate, today: calmDay(1, SNOW, SNOW, SNOW) }, clock };
  assert.ok(airIn(RegionId.BEACH, snowy).snow < airIn(RegionId.FARM, snowy).snow);
});

test('dentro de casa e na gruta não chove, não neva e não tem neblina', () => {
  const clock = { day: 1, minutes: atTime(12) };
  [RegionId.HOME, RegionId.CANTINA, RegionId.SHED, RegionId.COOP, RegionId.CAVE].forEach((regionId) =>
    assert.deepEqual(airIn(regionId, { climate: rainyClimate, clock }), CLEAR_AIR, regionId),
  );
});

test('a previsão conta o dia inteiro em uma frase', () => {
  assert.equal(describeForecast(calmDay(1, FOG, PARTLY_CLOUDY, RAIN)), 'sol entre nuvens durante o dia, neblina no começo da manhã, chuva à noite');
  assert.equal(describeForecast(calmDay(1, SUNNY, SNOW, SNOW)), 'neve durante o dia');
});

test('o inverno começa e termina no dia certo do calendário', () => {
  assert.equal(dateOf(calendar, firstDayOf(Season.WINTER)).season, Season.WINTER);
  assert.ok(planSeason(Season.WINTER, 5).some(({ blocks }) => blocks[1].weather === SNOW));
  assert.ok(planSeason(Season.SUMMER, 60).every(({ blocks }) => blocks.every(({ weather }) => weather !== SNOW)));
});
