import assert from 'node:assert/strict';
import { test } from 'node:test';
import { Direction } from '../src/domain/direction.js';
import { Activity, WALK_SPEED, resolveMotion } from '../src/domain/movement.js';

const intent = (pressed = {}) => ({
  up: false,
  down: false,
  left: false,
  right: false,
  ...pressed,
});

test('sem comandos, o personagem fica parado e mantém a direção', () => {
  const motion = resolveMotion(intent(), Direction.LEFT);

  assert.deepEqual(motion, {
    velocity: { x: 0, y: 0 },
    facing: Direction.LEFT,
    activity: Activity.IDLE,
  });
});

const cardinalCases = [
  ['up', Direction.UP, { x: 0, y: -WALK_SPEED }],
  ['down', Direction.DOWN, { x: 0, y: WALK_SPEED }],
  ['left', Direction.LEFT, { x: -WALK_SPEED, y: 0 }],
  ['right', Direction.RIGHT, { x: WALK_SPEED, y: 0 }],
];

for (const [key, facing, velocity] of cardinalCases) {
  test(`o comando ${key} move e vira o personagem`, () => {
    const start = facing === Direction.DOWN ? Direction.UP : Direction.DOWN;
    const motion = resolveMotion(intent({ [key]: true }), start);

    assert.deepEqual(motion, { velocity, facing, activity: Activity.WALKING });
  });
}

test('na diagonal, a velocidade total é a mesma da caminhada reta', () => {
  const { velocity } = resolveMotion(intent({ up: true, right: true }), Direction.UP);

  assert.ok(velocity.x > 0);
  assert.ok(velocity.y < 0);
  assert.ok(Math.abs(Math.hypot(velocity.x, velocity.y) - WALK_SPEED) < 1e-9);
});

test('na diagonal, mantém a direção atual quando ela faz parte do movimento', () => {
  const pressed = intent({ up: true, right: true });

  assert.equal(resolveMotion(pressed, Direction.UP).facing, Direction.UP);
  assert.equal(resolveMotion(pressed, Direction.RIGHT).facing, Direction.RIGHT);
});

test('na diagonal, usa a direção horizontal quando a atual não participa', () => {
  const { facing } = resolveMotion(intent({ up: true, right: true }), Direction.DOWN);

  assert.equal(facing, Direction.RIGHT);
});

test('comandos opostos se anulam', () => {
  const motion = resolveMotion(intent({ left: true, right: true }), Direction.UP);

  assert.equal(motion.activity, Activity.IDLE);
  assert.equal(motion.facing, Direction.UP);
});
