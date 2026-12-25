import assert from 'node:assert/strict';
import { test } from 'node:test';
import { createGameState } from '../src/domain/gameState.js';
import { describeClock } from '../src/domain/time/clock.js';
import { atTime } from '../src/domain/time/timeConfig.js';
import { createGameStore } from '../src/gameStore.js';
import { createStopwatch } from '../src/time/stopwatch.js';
import { createTimekeeper } from '../src/time/timekeeper.js';

const setUp = () => {
  const scenario = { now: 0, isRunning: true };
  const store = createGameStore(createGameState());
  const stopwatch = createStopwatch({ now: () => scenario.now });
  const timekeeper = createTimekeeper({
    store,
    stopwatch,
    isRunning: () => scenario.isRunning,
  });
  const play = (realMs, frameMs = 50) => {
    for (let elapsed = 0; elapsed < realMs; elapsed += frameMs) {
      scenario.now += frameMs;
      timekeeper.tick();
    }
  };
  timekeeper.tick();
  return { scenario, store, stopwatch, timekeeper, play, time: () => describeClock(store.state.clock).time };
};

test('cada segundo jogado vale um minuto no relógio', () => {
  const { play, timekeeper, time } = setUp();
  play(90_000);
  assert.equal(time(), '07:30');
  assert.equal(timekeeper.elapsedMs, 50);
});

test('quadros irregulares somam o mesmo tempo', () => {
  const { scenario, store, timekeeper } = setUp();
  const frames = [3, 47, 16, 200, 34, 400, 8, 292];
  for (let second = 0; second < 60; second += 1) {
    frames.forEach((frameMs) => {
      scenario.now += frameMs;
      timekeeper.tick();
    });
  }
  assert.ok(Math.abs(store.state.clock.minutes - atTime(7)) < 0.001);
});

test('em pausa nada avança, e a volta não cobra o tempo parado', () => {
  const { scenario, store, timekeeper, play, time } = setUp();
  play(10_000);
  const before = store.state;
  scenario.isRunning = false;
  play(600_000);
  assert.equal(store.state, before);
  assert.equal(timekeeper.elapsedMs, 0);
  scenario.isRunning = true;
  play(10_000);
  assert.equal(time(), '06:20');
});

test('o tempo em segundo plano não é contado', () => {
  const { scenario, stopwatch, timekeeper, play, time } = setUp();
  play(10_000);
  stopwatch.reset();
  scenario.now += 800;
  timekeeper.tick();
  scenario.now += 3_600_000;
  timekeeper.tick();
  assert.equal(time(), '06:10');
});
