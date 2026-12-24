import assert from 'node:assert/strict';
import { test } from 'node:test';
import { Activity } from '../src/domain/movement.js';
import { NpcId, findNearbyNpc } from '../src/domain/npcs.js';
import { REGIONS, RegionId } from '../src/domain/regions.js';
import { TILE_SIZE } from '../src/domain/terrain.js';
import { createWorldMap } from '../src/domain/worldMap.js';
import { createVillagerCrowd } from '../src/village/villagerCrowd.js';

const FRAME_MS = 50;
const FIVE_MINUTES = 300_000;
const { map } = createWorldMap(REGIONS[RegionId.VILLAGE].rows);
const createCrowd = () => createVillagerCrowd(Object.values(NpcId), map);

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

  visited.forEach((tiles) => assert.ok(tiles.size >= 8));
  assert.ok(closest >= TILE_SIZE);
});

test('quem está ao alcance da conversa espera parado enquanto o jogador fica perto', () => {
  const crowd = createCrowd();
  while (crowd.find(NpcId.TICO).activity !== Activity.WALKING) crowd.advance(FRAME_MS, null);
  const { x, y } = crowd.find(NpcId.TICO);
  const player = { x: x + 28, y };
  for (let elapsed = 0; elapsed < 60_000; elapsed += FRAME_MS) crowd.advance(FRAME_MS, player);

  assert.equal(crowd.find(NpcId.TICO).x, x);
  assert.equal(findNearbyNpc(crowd.villagers, player), NpcId.TICO);
  assert.ok(crowd.find(NpcId.AMORA).activity !== undefined);
});
