import assert from 'node:assert/strict';
import { test } from 'node:test';
import { Direction } from '../src/domain/direction.js';
import { InteractionKind } from '../src/domain/interaction.js';
import { Prop } from '../src/domain/props.js';
import { TapKind, resolveTap } from '../src/domain/tapTarget.js';

const center = (column, row) => ({ x: column * 16 + 8, y: row * 16 + 8 });
const player = { position: center(10, 10), tile: { column: 10, row: 10 } };
const tap = (point, { places = {}, props = [] } = {}) =>
  resolveTap({ point, ...player, places, props });

test('tocar em um tile vizinho vira a raposa para ele', () => {
  assert.deepEqual(tap(center(10, 9)), { kind: TapKind.TILE, direction: Direction.UP });
  assert.deepEqual(tap(center(10, 11)), { kind: TapKind.TILE, direction: Direction.DOWN });
  assert.deepEqual(tap(center(9, 10)), { kind: TapKind.TILE, direction: Direction.LEFT });
  assert.deepEqual(tap(center(11, 10)), { kind: TapKind.TILE, direction: Direction.RIGHT });
});

test('tocar na própria raposa usa o tile à frente', () => {
  assert.deepEqual(tap(center(10, 10)), { kind: TapKind.TILE, direction: null });
});

test('chão distante ou na diagonal não faz nada', () => {
  assert.equal(tap(center(11, 11)), null);
  assert.equal(tap(center(14, 10)), null);
});

test('tocar na copa alcança a árvore vizinha, mas não a distante', () => {
  const near = [{ type: Prop.TREE, column: 10, row: 9 }];
  const far = [{ type: Prop.TREE, column: 10, row: 5 }];
  assert.deepEqual(tap(center(10, 7), { props: near }), {
    kind: TapKind.TILE,
    direction: Direction.UP,
  });
  assert.equal(tap(center(10, 3), { props: far }), null);
});

test('portas, objetos e coletas respondem só dentro do alcance', () => {
  const door = { doorId: 'casa', x: 10 * 16 + 8, y: 9 * 16 + 8 };
  const shell = { spotId: 'a', x: 20 * 16 + 8, y: 10 * 16 + 8 };
  const places = { doors: [door], spots: [shell] };

  const near = tap({ x: door.x, y: door.y - 14 }, { places });
  assert.equal(near.kind, TapKind.INTERACT);
  assert.equal(near.interaction.kind, InteractionKind.DOOR);
  assert.equal(near.interaction.doorId, 'casa');
  assert.deepEqual(tap(center(20, 10), { places }), { kind: TapKind.TOO_FAR });
});

test('entre dois lugares próximos, vale o que foi tocado', () => {
  const left = { spotId: 'esquerda', ...center(9, 10) };
  const right = { spotId: 'direita', ...center(11, 10) };
  const { interaction } = tap(center(11, 10), { places: { spots: [left, right] } });
  assert.equal(interaction.spotId, 'direita');
});
