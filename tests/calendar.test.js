import assert from 'node:assert/strict';
import { test } from 'node:test';
import { createGameState } from '../src/domain/gameState.js';
import { restUntil } from '../src/domain/rest.js';
import {
  SEASON_DAYS,
  Season,
  YEAR_DAYS,
  createCalendar,
  dateOf,
  inSeason,
  listSeasonNames,
  seasonOf,
} from '../src/domain/time/calendar.js';
import { findNextMorning, passTime } from '../src/domain/time/passTime.js';
import { GAME_HOUR, GAME_MINUTE, atTime } from '../src/domain/time/timeConfig.js';

const { SPRING, SUMMER, AUTUMN, WINTER } = Season;
const calendar = createCalendar();
const dateAt = (day) => Object.values(dateOf(calendar, day));

test('o ano tem quatro estações de 28 dias, na ordem certa', () => {
  assert.equal(SEASON_DAYS, 28);
  assert.equal(YEAR_DAYS, 112);
  assert.deepEqual(dateAt(1), [SPRING, 1, 1]);
  assert.deepEqual(dateAt(28), [SPRING, 28, 1]);
  assert.deepEqual(dateAt(29), [SUMMER, 1, 1]);
  assert.deepEqual(dateAt(57), [AUTUMN, 1, 1]);
  assert.deepEqual(dateAt(85), [WINTER, 1, 1]);
  assert.deepEqual(dateAt(112), [WINTER, 28, 1]);
  assert.deepEqual(dateAt(113), [SPRING, 1, 2]);
  assert.deepEqual(dateAt(1 + 112 * 9 + 30), [SUMMER, 3, 10]);
});

test('a duração da estação é configurável', () => {
  assert.deepEqual(Object.values(dateOf(calendar, 8, 7)), [SUMMER, 1, 1]);
  assert.deepEqual(Object.values(dateOf(calendar, 29, 7)), [SPRING, 1, 2]);
});

test('o calendário pode começar em qualquer dia do relógio', () => {
  assert.deepEqual(Object.values(dateOf(createCalendar(40), 40)), [SPRING, 1, 1]);
  assert.deepEqual(Object.values(dateOf(createCalendar(40), 68)), [SUMMER, 1, 1]);
});

test('a estação vira à meia-noite, com o relógio correndo ou dormindo', () => {
  const lastNight = { ...createGameState(), clock: { day: 28, minutes: atTime(23, 59) } };
  assert.equal(seasonOf(lastNight), SPRING);
  assert.equal(seasonOf(passTime(lastNight, GAME_MINUTE / 2)), SPRING);
  assert.equal(seasonOf(passTime(lastNight, GAME_MINUTE)), SUMMER);
  const rested = restUntil(lastNight, findNextMorning(lastNight.clock));
  assert.equal(seasonOf(rested), SUMMER);
  assert.equal(rested.climate.today.day, 29);
});

test('um ano inteiro em passos irregulares termina no mesmo lugar que de uma vez', () => {
  const hours = YEAR_DAYS * 24;
  const atOnce = passTime(createGameState(), hours * GAME_HOUR);
  let stepped = createGameState();
  for (let hour = 0; hour < hours; hour += 7) {
    stepped = passTime(stepped, Math.min(7, hours - hour) * GAME_HOUR);
  }
  assert.equal(stepped.clock.day, 113);
  assert.deepEqual(stepped.climate, atOnce.climate);
  assert.deepEqual(Object.values(dateOf(calendar, stepped.clock.day)), [SPRING, 1, 2]);
});

test('os nomes das estações formam frases em português', () => {
  assert.equal(inSeason(SPRING), 'na primavera');
  assert.equal(inSeason(WINTER), 'no inverno');
  assert.equal(listSeasonNames([SPRING, SUMMER, AUTUMN]), 'primavera, verão e outono');
  assert.equal(listSeasonNames([WINTER]), 'inverno');
});
