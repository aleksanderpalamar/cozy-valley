import assert from 'node:assert/strict';
import { test } from 'node:test';
import { Direction } from '../src/domain/direction.js';
import { Activity } from '../src/domain/movement.js';
import { resolveInteraction } from '../src/domain/interaction.js';
import { NpcId } from '../src/domain/npcs.js';
import { locateNpc } from '../src/domain/npcRoutes.js';
import { regionMapOf } from '../src/domain/regionMaps.js';
import { RegionId } from '../src/domain/regions.js';
import { TILE_SIZE } from '../src/domain/terrain.js';
import { createVillagerCrowd } from '../src/village/villagerCrowd.js';

const FRAME_MS = 50;
const FIVE_MINUTES = 300_000;
const createCrowd = (routines, regionId = RegionId.VILLAGE) =>
  createVillagerCrowd({ regionId, routines });

test('os moradores circulam por cinco minutos sem pisar em obstáculos nem parar no mesmo lugar', () => {
  const crowd = createCrowd();
  const visited = new Map(Object.values(NpcId).map((npcId) => [npcId, new Set()]));
  const regions = new Map(Object.values(NpcId).map((npcId) => [npcId, new Set()]));
  let closest = Infinity;

  for (let elapsed = 0; elapsed < FIVE_MINUTES; elapsed += FRAME_MS) {
    crowd.advance(FRAME_MS, null);
    const everyone = Object.entries(crowd.routines);
    everyone.forEach(([npcId, { x, y, activity }], index) => {
      const regionId = locateNpc(npcId, crowd.routines);
      const column = Math.floor(x / TILE_SIZE);
      const row = Math.floor(y / TILE_SIZE);
      assert.equal(regionMapOf(regionId).solid[row][column], false, `${npcId} ${regionId}`);
      visited.get(npcId).add(`${column},${row}`);
      regions.get(npcId).add(regionId);
      everyone.slice(index + 1).forEach(([otherId, other]) => {
        const isApart = locateNpc(otherId, crowd.routines) !== regionId;
        if (isApart || activity !== Activity.IDLE || other.activity !== Activity.IDLE) return;
        closest = Math.min(closest, Math.hypot(other.x - x, other.y - y));
      });
    });
  }

  assert.equal(visited.get(NpcId.BENTO).size, 1);
  assert.ok(visited.get(NpcId.TICO).size >= 100);
  assert.ok(regions.get(NpcId.NILO).has(RegionId.LIBRARY));
  assert.ok(regions.get(NpcId.PINGO).has(RegionId.VILLAGE));
  assert.ok(closest >= TILE_SIZE, `${closest}`);
});

test('só aparecem na região os moradores que estão nela', () => {
  const crowd = createCrowd();
  assert.deepEqual(crowd.villagers.map(({ npcId }) => npcId), [NpcId.BENTO, NpcId.TICO]);
  assert.equal(Object.keys(crowd.routines).length, Object.values(NpcId).length);
});

test('amigos parados lado a lado se olham e sabem que estão juntos', () => {
  const beside = (npcId, stopIndex, x) => [
    npcId,
    { ...createCrowd().routines[npcId], stopIndex, x, y: 300, restMs: 5000 },
  ];
  const routines = Object.fromEntries([beside(NpcId.CORA, 0, 300), beside(NpcId.PINGO, 0, 328)]);
  const crowd = createCrowd(routines, RegionId.BEACH);

  assert.equal(crowd.find(NpcId.CORA).facing, Direction.RIGHT);
  assert.equal(crowd.find(NpcId.PINGO).facing, Direction.LEFT);
  assert.deepEqual(crowd.companionsOf(NpcId.CORA), [NpcId.PINGO]);
});

test('os encontros combinados nas rotinas acontecem de verdade', () => {
  const crowd = createCrowd();
  const meetings = new Set();
  for (let elapsed = 0; elapsed < 4 * FIVE_MINUTES; elapsed += 250) {
    crowd.advance(250, null);
    crowd.meetings.forEach((pair) => meetings.add(pair.join()));
  }
  [
    [NpcId.CELINA, NpcId.NILO],
    [NpcId.CORA, NpcId.PINGO],
    [NpcId.NILO, NpcId.BREU],
    [NpcId.AMORA, NpcId.JASMIM],
    [NpcId.TICO, NpcId.PINGO],
  ].forEach((pair) => assert.ok(meetings.has(pair.join()), pair.join()));
});

test('quem está ao alcance da conversa espera parado enquanto o jogador fica perto', () => {
  const crowd = createCrowd();
  while (crowd.find(NpcId.TICO).activity !== Activity.WALKING) crowd.advance(FRAME_MS, null);
  const { x, y } = crowd.find(NpcId.TICO);
  const player = { x: x + 28, y };
  for (let elapsed = 0; elapsed < 60_000; elapsed += FRAME_MS) crowd.advance(FRAME_MS, player);

  assert.equal(crowd.find(NpcId.TICO).x, x);
  assert.equal(resolveInteraction(player, { villagers: crowd.villagers }).npcId, NpcId.TICO);
  assert.equal(crowd.find(NpcId.AMORA), null);
});

test('ao voltar para a região, cada morador continua de onde estava', () => {
  const crowd = createCrowd();
  for (let elapsed = 0; elapsed < 20_000; elapsed += FRAME_MS) crowd.advance(FRAME_MS, null);
  const returned = createCrowd(crowd.routines);

  assert.deepEqual(returned.villagers, crowd.villagers);
});
