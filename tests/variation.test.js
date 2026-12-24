import assert from 'node:assert/strict';
import { test } from 'node:test';
import { pickVariant } from '../src/domain/variation.js';

const picks = Array.from({ length: 400 }, (_, index) =>
  pickVariant(index % 20, Math.floor(index / 20), 4),
);

test('a variação é estável para a mesma posição', () => {
  assert.equal(pickVariant(7, 3, 4), pickVariant(7, 3, 4));
});

test('a variação usa todas as opções sem sair do intervalo', () => {
  assert.deepEqual([...new Set(picks)].sort(), [0, 1, 2, 3]);
});
