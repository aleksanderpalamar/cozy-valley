import assert from 'node:assert/strict';
import { test } from 'node:test';
import {
  advanceClock,
  createClock,
  describeClock,
  timeUntil,
  toGameTime,
} from '../src/domain/time/clock.js';
import { DayPeriod, periodOf } from '../src/domain/time/dayPeriod.js';
import { DAY_MINUTES, GAME_MINUTE, REAL_MINUTES_PER_DAY, atTime } from '../src/domain/time/timeConfig.js';

const REAL_MINUTE_MS = 60_000;
const play = (realMs, frameMs) => {
  let clock = createClock();
  for (let elapsed = 0; elapsed < realMs; elapsed += frameMs) {
    clock = advanceClock(clock, toGameTime(Math.min(frameMs, realMs - elapsed)));
  }
  return clock;
};

test('uma partida nova começa na manhã do primeiro dia', () => {
  assert.equal(describeClock(createClock()).day, 1);
  assert.equal(describeClock(createClock()).time, '06:00');
});

test('um dia inteiro no jogo dura 24 minutos reais', () => {
  assert.equal(REAL_MINUTES_PER_DAY, 24);
  const nextDay = play(24 * REAL_MINUTE_MS, 1000);
  assert.deepEqual(describeClock(nextDay), { day: 2, time: '06:00' });
});

test('o relógio marca a mesma hora em qualquer taxa de quadros', () => {
  const readings = [1000 / 144, 1000 / 60, 1000 / 30, 1000 / 12, 700].map((frameMs) =>
    play(5 * REAL_MINUTE_MS, frameMs),
  );
  readings.forEach(({ day, minutes }) => {
    assert.equal(day, 1);
    assert.ok(Math.abs(minutes - atTime(11)) < 0.001, String(minutes));
  });
});

test('a meia-noite vira o dia, mesmo em um salto de vários dias', () => {
  const lateNight = { day: 3, minutes: atTime(23, 59) };
  assert.deepEqual(describeClock(advanceClock(lateNight, GAME_MINUTE)), { day: 4, time: '00:00' });
  const farAhead = advanceClock(lateNight, 2 * DAY_MINUTES * GAME_MINUTE);
  assert.deepEqual(describeClock(farAhead), { day: 5, time: '23:59' });
});

test('o tempo que falta até um horário é sempre no futuro', () => {
  assert.equal(timeUntil({ day: 1, minutes: atTime(22) }, atTime(6)), 8 * 60 * GAME_MINUTE);
  assert.equal(timeUntil({ day: 1, minutes: atTime(5) }, atTime(6)), 60 * GAME_MINUTE);
  assert.equal(timeUntil({ day: 1, minutes: atTime(6) }, atTime(6)), 24 * 60 * GAME_MINUTE);
});

test('cada hora do dia pertence a um período', () => {
  const periodAt = (hours) => periodOf({ day: 1, minutes: atTime(hours) });
  assert.deepEqual([0, 5, 8, 14, 18, 22].map(periodAt), [
    DayPeriod.LATE_NIGHT,
    DayPeriod.DAWN,
    DayPeriod.MORNING,
    DayPeriod.AFTERNOON,
    DayPeriod.DUSK,
    DayPeriod.NIGHT,
  ]);
});
