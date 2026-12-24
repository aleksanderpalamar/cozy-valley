import assert from 'node:assert/strict';
import { test } from 'node:test';
import { InteractionKind, resolveInteraction } from '../src/domain/interaction.js';

const door = { doorId: 'casa', x: 100, y: 100, destination: { regionId: 'home', doorId: 'casa' } };
const tico = { npcId: 'tico', x: 120, y: 100 };
const resolve = (x, y, villagers = [], doors = [door]) =>
  resolveInteraction({ x, y }, { villagers, doors });

test('a porta só responde de perto', () => {
  assert.deepEqual(resolve(100, 104), { kind: InteractionKind.DOOR, ...door });
  assert.equal(resolve(100, 140), null);
});

test('entre morador e porta, vale quem está mais perto', () => {
  assert.equal(resolve(102, 100, [tico]).kind, InteractionKind.DOOR);
  assert.deepEqual(resolve(116, 100, [tico]), { kind: InteractionKind.TALK, npcId: 'tico' });
});

test('pontos de interesse e coletas também respondem de perto', () => {
  const point = { pointId: 'mural', label: 'Mural', x: 200, y: 100 };
  const spot = { spotId: 'beach:1,1', itemId: 'shell', x: 230, y: 100 };
  const near = (x) => resolveInteraction({ x, y: 100 }, { points: [point], spots: [spot] });

  assert.deepEqual(near(196), { kind: InteractionKind.INSPECT, ...point });
  assert.deepEqual(near(226), { kind: InteractionKind.GATHER, ...spot });
  assert.equal(near(300), null);
});
