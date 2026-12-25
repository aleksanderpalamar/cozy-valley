import assert from 'node:assert/strict';
import { test } from 'node:test';
import { createGameState } from '../src/domain/gameState.js';
import { REST_CHOICES, forecastRest, listRests, restUntil } from '../src/domain/rest.js';
import { recoveryRateOf } from '../src/domain/needs.js';
import { recoverStamina } from '../src/domain/stamina.js';
import { describeClock } from '../src/domain/time/clock.js';
import { GAME_MINUTE, atTime } from '../src/domain/time/timeConfig.js';

const at = (day, ...time) => ({ day, minutes: atTime(...time) });
const tired = (clock, stamina = 20) => ({ ...createGameState(), clock, stamina });
const wakeTimes = (clock) => listRests(clock).map(({ wakesAt }) => describeClock(wakesAt));

test('as opções vão de um cochilo até a manhã seguinte', () => {
  assert.deepEqual(wakeTimes(at(2, 21, 40)), [
    { day: 2, time: '21:45' },
    { day: 2, time: '21:50' },
    { day: 2, time: '22:10' },
    { day: 2, time: '22:40' },
    { day: 3, time: '06:00' },
  ]);
  assert.equal(REST_CHOICES.length, 5);
});

test('um cochilo atravessa a meia-noite e muda o dia', () => {
  assert.deepEqual(wakeTimes(at(2, 23, 55)).slice(0, 2), [
    { day: 3, time: '00:00' },
    { day: 3, time: '00:05' },
  ]);
  assert.deepEqual(wakeTimes(at(3, 2)).at(-1), { day: 3, time: '06:00' });
});

test('a energia recuperada acompanha a duração, sem passar do limite', () => {
  const state = tired(at(1, 13));
  const gains = listRests(state.clock).map(({ wakesAt }) => forecastRest(state, wakesAt).gained);
  gains.slice(1).forEach((gain, index) => assert.ok(gain > gains[index]));
  assert.equal(forecastRest(tired(at(1, 22), 90), at(2, 6)).gained, 10);
});

test('descansar avança o mundo, recupera energia e não cansa ao mesmo tempo', () => {
  const state = { ...tired(at(1, 13)), routines: { tico: {} } };
  const woken = restUntil(state, at(1, 14));
  assert.deepEqual(woken.clock, at(1, 14));
  assert.equal(woken.stamina, recoverStamina(20, 60 * GAME_MINUTE, recoveryRateOf(state.needs)));
  assert.deepEqual(woken.routines, {});
  assert.equal(woken.inventory, state.inventory);
});

test('o mesmo descanso aplicado de novo não muda nada', () => {
  const wakesAt = at(2, 6);
  const woken = restUntil(tired(at(1, 22)), wakesAt);
  assert.equal(restUntil(woken, wakesAt), woken);
  const later = { ...woken, clock: at(2, 7) };
  assert.equal(restUntil(later, wakesAt), later);
});
