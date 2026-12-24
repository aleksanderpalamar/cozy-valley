import assert from 'node:assert/strict';
import { test } from 'node:test';
import { resolveInteraction } from '../src/domain/interaction.js';
import { NpcId } from '../src/domain/npcs.js';

const findNearbyNpc = (npcs, position) => resolveInteraction(position, { villagers: npcs })?.npcId ?? null;

const villagers = [
  { npcId: NpcId.AMORA, x: 100, y: 100 },
  { npcId: NpcId.TICO, x: 130, y: 100 },
];

test('encontra o morador mais próximo dentro do alcance', () => {
  assert.equal(findNearbyNpc(villagers, { x: 118, y: 100 }), NpcId.TICO);
  assert.equal(findNearbyNpc(villagers, { x: 105, y: 110 }), NpcId.AMORA);
});

test('não encontra ninguém longe demais', () => {
  assert.equal(findNearbyNpc(villagers, { x: 300, y: 100 }), null);
  assert.equal(findNearbyNpc([], { x: 0, y: 0 }), null);
});
