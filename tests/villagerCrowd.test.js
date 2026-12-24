import assert from 'node:assert/strict';
import { test } from 'node:test';
import { Activity } from '../src/domain/movement.js';
import { resolveInteraction } from '../src/domain/interaction.js';
import { NpcId } from '../src/domain/npcs.js';
import { REGIONS, RegionId, createRegionMap } from '../src/domain/regions.js';
import { TILE_SIZE } from '../src/domain/terrain.js';
import { createVillagerCrowd } from '../src/village/villagerCrowd.js';

const FRAME_MS = 50;
const FIVE_MINUTES = 300_000;
const { map } = createRegionMap(RegionId.VILLAGE);
const createCrowd = (routines) =>
  createVillagerCrowd(REGIONS[RegionId.VILLAGE].npcIds, map, routines);

test('os moradores circulam por cinco minutos sem pisar em obstáculos nem se tocar', () => {
  const crowd = createCrowd();
  const visited = new Map(crowd.villagers.map(({ npcId }) => [npcId, new Set()]));
  let closest = Infinity;

  for (let elapsed = 0; elapsed < FIVE_MINUTES; elapsed += FRAME_MS) {
    crowd.advance(FRAME_MS, null);
    crowd.villagers.forEach(({ npcId, x, y }, index) => {
      const column = Math.floor(x / TILE_SIZE);
      const row = Math.floor(y / TILE_SIZE);
      assert.equal(map.solid[row][column], false);
      visited.get(npcId).add(`${column},${row}`);
      crowd.villagers.slice(index + 1).forEach((other) => {
        closest = Math.min(closest, Math.hypot(other.x - x, other.y - y));
      });
    });
  }

  assert.equal(visited.get(NpcId.BENTO).size, 1);
  assert.ok(visited.get(NpcId.TICO).size >= 100);
  assert.ok(closest >= TILE_SIZE);
});

test('quem está ao alcance da conversa espera parado enquanto o jogador fica perto', () => {
  const crowd = createCrowd();
  while (crowd.find(NpcId.TICO).activity !== Activity.WALKING) crowd.advance(FRAME_MS, null);
  const { x, y } = crowd.find(NpcId.TICO);
  const player = { x: x + 28, y };
  for (let elapsed = 0; elapsed < 60_000; elapsed += FRAME_MS) crowd.advance(FRAME_MS, player);

  assert.equal(crowd.find(NpcId.TICO).x, x);
  assert.equal(resolveInteraction(player, crowd.villagers, []).npcId, NpcId.TICO);
  assert.equal(crowd.find(NpcId.AMORA), null);
});

test('ao voltar para a região, cada morador continua de onde estava', () => {
  const crowd = createCrowd();
  for (let elapsed = 0; elapsed < 20_000; elapsed += FRAME_MS) crowd.advance(FRAME_MS, null);
  const returned = createCrowd(crowd.routines);

  assert.deepEqual(returned.villagers, crowd.villagers);
});
