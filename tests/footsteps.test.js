import assert from 'node:assert/strict';
import { test } from 'node:test';
import { createGameState } from '../src/domain/gameState.js';
import { WALK_SPEED } from '../src/domain/movement.js';
import { stepCueAt } from '../src/domain/soundscape/footing.js';
import { createStride } from '../src/domain/soundscape/footsteps.js';
import { SoundCue } from '../src/domain/soundscape/soundCues.js';
import { TILE_SIZE } from '../src/domain/terrain.js';
import { SEASON_DAYS } from '../src/domain/time/calendar.js';

const place = (column, changes = {}) => ({ regionId: 'farm', column, row: 3, facing: 'right', ...changes });

const walk = (stride, tiles, frames, from = 0) =>
  Array.from({ length: frames }, (_, index) => stride.follow(place(from + (tiles * (index + 1)) / frames)))
    .filter(Boolean).length;

test('os passos seguem a distância, não os quadros', () => {
  const slow = createStride();
  const fast = createStride();
  slow.follow(place(0));
  fast.follow(place(0));
  assert.equal(walk(slow, 20, 200), walk(fast, 20, 2000));
});

test('há dois passos por ciclo da animação de caminhada', () => {
  const stride = createStride();
  stride.follow(place(0));
  const seconds = 10;
  const steps = walk(stride, (WALK_SPEED * seconds) / TILE_SIZE, 60 * seconds);
  assert.ok(Math.abs(steps - seconds * 4) <= 1, `${steps}`);
});

test('parado, preso num obstáculo, viajando ou carregando, não há passos', () => {
  const stride = createStride();
  stride.follow(place(0));
  assert.equal(Array.from({ length: 300 }, () => stride.follow(place(0))).some(Boolean), false);
  assert.equal(stride.follow(place(40)), false);
  assert.equal(stride.follow(place(40.1, { regionId: 'road' })), false);
  assert.equal(stride.follow(null), false);
  assert.equal(stride.follow(place(40.2)), false);
});

test('o primeiro passo vem logo que se anda', () => {
  const stride = createStride();
  stride.follow(place(0));
  assert.ok(walk(stride, 0.25, 5) === 1);
});

test('cada chão tem o seu passo', () => {
  const spring = createGameState();
  const stepOn = (regionId, column, row, state = spring) => stepCueAt(state, regionId, { column, row });
  assert.equal(stepOn('farm', 14, 14), SoundCue.STEP_GRASS);
  assert.equal(stepOn('farm', 11, 12), SoundCue.STEP_DIRT);
  assert.equal(stepOn('village', 26, 24), SoundCue.STEP_STONE);
  assert.equal(stepOn('beach', 30, 20), SoundCue.STEP_SAND);
  assert.equal(stepOn('beach', 55, 30), SoundCue.STEP_WOOD);
  assert.equal(stepOn('road', 37, 14), SoundCue.STEP_WOOD);
  assert.equal(stepOn('cave', 28, 39), SoundCue.STEP_STONE);
  assert.equal(stepOn('home', 18, 18), SoundCue.STEP_WOOD);
  const tilled = { ...spring, plots: new Map([['25,8', { moistureMs: 0, crop: null }]]) };
  assert.equal(stepOn('farm', 25, 8, tilled), SoundCue.STEP_TILLED);
  const winter = { ...spring, clock: { day: spring.calendar.firstDay + 3 * SEASON_DAYS, minutes: 600 } };
  assert.equal(stepOn('farm', 14, 14, winter), SoundCue.STEP_SNOW);
  assert.equal(stepOn('home', 18, 18, winter), SoundCue.STEP_WOOD);
});

test('o tapete da casa abafa o passo', () => {
  const state = createGameState();
  const cues = new Set(
    Array.from({ length: 36 }, (_, column) => stepCueAt(state, 'home', { column, row: 14 })),
  );
  assert.ok(cues.has(SoundCue.STEP_RUG) && cues.has(SoundCue.STEP_WOOD));
});
