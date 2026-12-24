import assert from 'node:assert/strict';
import { test } from 'node:test';
import { SHAPE_COUNT, resolveShape } from '../src/domain/autotile.js';

const shapeOf = (rows, column, row) =>
  resolveShape((x, y) => rows[y]?.[x] === '#', column, row);

test('existem 47 formatos de borda', () => {
  assert.equal(SHAPE_COUNT, 47);
});

test('um tile isolado usa o primeiro formato e um cercado usa o último', () => {
  assert.equal(shapeOf(['...', '.#.', '...'], 1, 1), 0);
  assert.equal(shapeOf(['###', '###', '###'], 1, 1), SHAPE_COUNT - 1);
});

test('uma diagonal só importa quando os dois lados vizinhos existem', () => {
  const isolated = shapeOf(['...', '.#.', '...'], 1, 1);
  assert.equal(shapeOf(['#.#', '.#.', '#.#'], 1, 1), isolated);
  assert.notEqual(shapeOf(['##.', '##.', '...'], 1, 1), shapeOf(['.#.', '##.', '...'], 1, 1));
});
