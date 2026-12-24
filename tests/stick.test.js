import assert from 'node:assert/strict';
import { test } from 'node:test';
import { NO_INTENT } from '../src/domain/movement.js';
import { STICK_RADIUS, createStickTracker, resolveStick } from '../src/input/stick.js';

const pressed = (intent) => Object.keys(intent).filter((key) => intent[key]);

test('o direcional reconhece as oito direções', () => {
  const cases = [
    [40, 0, ['right']],
    [40, 8, ['right']],
    [30, 30, ['down', 'right']],
    [0, 40, ['down']],
    [-30, 30, ['down', 'left']],
    [-40, 0, ['left']],
    [-30, -30, ['up', 'left']],
    [0, -40, ['up']],
    [30, -30, ['up', 'right']],
  ];
  cases.forEach(([x, y, expected]) =>
    assert.deepEqual(pressed(resolveStick({ x, y }).intent), expected, `${x},${y}`),
  );
});

test('um toque perto do centro não anda e o botão nunca sai da base', () => {
  assert.deepEqual(resolveStick({ x: 5, y: 5 }).intent, NO_INTENT);
  const { knob } = resolveStick({ x: 300, y: 400 });
  assert.ok(Math.abs(Math.hypot(knob.x, knob.y) - STICK_RADIUS) < 1e-9);
});

test('só o dedo que segurou o direcional o controla', () => {
  const stick = createStickTracker();
  assert.equal(stick.press(1, { x: 40, y: 0 }), true);
  assert.equal(stick.press(2, { x: -40, y: 0 }), false);
  stick.move(2, { x: -40, y: 0 });
  stick.release(2);
  assert.deepEqual(pressed(stick.intent), ['right']);

  stick.move(1, { x: 0, y: 40 });
  assert.deepEqual(pressed(stick.intent), ['down']);
  stick.release(1);
  assert.deepEqual(stick.intent, NO_INTENT);
});

test('depois de uma interrupção, o dedo esquecido não volta a mover', () => {
  const stick = createStickTracker();
  stick.press(1, { x: 40, y: 0 });
  stick.reset();
  stick.move(1, { x: 40, y: 0 });

  assert.deepEqual(stick.intent, NO_INTENT);
  assert.deepEqual(stick.knob, { x: 0, y: 0 });
});
