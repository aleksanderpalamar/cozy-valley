import assert from 'node:assert/strict';
import { test } from 'node:test';
import { Direction } from '../src/domain/direction.js';
import { resolveTarget } from '../src/domain/targeting.js';

test('o alvo é o tile à frente dos pés do personagem', () => {
  const feet = { x: 5 * 16 + 1, y: 3 * 16 + 15 };

  assert.deepEqual(resolveTarget(feet, Direction.UP), { column: 5, row: 2 });
  assert.deepEqual(resolveTarget(feet, Direction.DOWN), { column: 5, row: 4 });
  assert.deepEqual(resolveTarget(feet, Direction.LEFT), { column: 4, row: 3 });
  assert.deepEqual(resolveTarget(feet, Direction.RIGHT), { column: 6, row: 3 });
});
