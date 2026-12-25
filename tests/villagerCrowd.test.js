import assert from 'node:assert/strict';
import { test } from 'node:test';
import { Doing } from '../src/domain/agendaBlocks.js';
import { Direction } from '../src/domain/direction.js';
import { Activity } from '../src/domain/movement.js';
import { resolveInteraction } from '../src/domain/interaction.js';
import { NpcId } from '../src/domain/npcs.js';
import { isAtHome } from '../src/domain/npcDay.js';
import { regionMapOf } from '../src/domain/regionMaps.js';
import { RegionId } from '../src/domain/regions.js';
import { TILE_SIZE } from '../src/domain/terrain.js';
import { advanceClock, toGameTime } from '../src/domain/time/clock.js';
import { atTime } from '../src/domain/time/timeConfig.js';
import { createVillagerCrowd } from '../src/village/villagerCrowd.js';

const FRAME_MS = 50;
const at = (...time) => ({ day: 1, minutes: atTime(...time) });
const startCrowd = ({ clock = at(10), regionId = RegionId.VILLAGE, routines } = {}) => {
  const crowd = createVillagerCrowd({ regionId, clock, routines });
  let now = clock;
  return {
    crowd,
    get now() {
      return now;
    },
    live(realMs, { frameMs = FRAME_MS, player = null, watch = () => {} } = {}) {
      for (let elapsed = 0; elapsed < realMs; elapsed += frameMs) {
        now = advanceClock(now, toGameTime(frameMs));
        crowd.advance(now, frameMs, player);
        watch(now);
      }
    },
  };
};
const everyone = Object.values(NpcId);

test('num dia inteiro ninguém pisa em obstáculo, se repete ou para em cima de outro', () => {
  const scenario = startCrowd({ clock: at(5) });
  const { crowd } = scenario;
  const regions = new Map(everyone.map((npcId) => [npcId, new Set()]));
  let closest = Infinity;

  scenario.live(24 * 60_000, {
    frameMs: 100,
    watch() {
      const present = Object.entries(crowd.routines);
      assert.equal(present.length, everyone.length);
      present.forEach(([npcId, npc], index) => {
        const { x, y, regionId } = npc;
        const { solid } = regionMapOf(regionId);
        assert.equal(solid[Math.floor(y / TILE_SIZE)][Math.floor(x / TILE_SIZE)], false, npcId);
        regions.get(npcId).add(regionId);
        present.slice(index + 1).forEach(([otherId, other]) => {
          const areResting = [npc, other].every(
            (one) => one.activity === Activity.IDLE && !isAtHome(one),
          );
          if (other.regionId !== regionId || !areResting) return;
          const distance = Math.hypot(other.x - x, other.y - y);
          assert.ok(distance >= TILE_SIZE, `${npcId} e ${otherId}`);
          closest = Math.min(closest, distance);
        });
      });
    },
  });

  assert.ok(closest < Infinity);
  assert.ok(regions.get(NpcId.BENTO).has(RegionId.CANTINA));
  assert.ok(regions.get(NpcId.NILO).has(RegionId.LIBRARY));
  assert.ok(regions.get(NpcId.PINGO).has(RegionId.VILLAGE));
  assert.ok(regions.get(NpcId.JASMIM).has(RegionId.BEACH));
});

test('só aparecem na região os moradores que estão nela, e fora de casa', () => {
  const { crowd } = startCrowd();
  assert.deepEqual(crowd.villagers.map(({ npcId }) => npcId), [NpcId.BENTO, NpcId.TICO]);
  assert.equal(Object.keys(crowd.routines).length, everyone.length);
  assert.deepEqual(startCrowd({ clock: at(2), regionId: RegionId.CANTINA }).crowd.villagers, []);
});

test('amigos parados lado a lado se olham e sabem que estão juntos', () => {
  const { crowd } = startCrowd({ clock: at(12, 30), regionId: RegionId.BEACH });

  assert.equal(crowd.find(NpcId.CORA).facing, Direction.LEFT);
  assert.equal(crowd.find(NpcId.PINGO).facing, Direction.RIGHT);
  assert.deepEqual(crowd.companionsOf(NpcId.CORA), [NpcId.PINGO]);
});

test('os encontros combinados nas rotinas acontecem de verdade', () => {
  const scenario = startCrowd({ clock: at(5) });
  const meetings = new Set();
  scenario.live(24 * 60_000, {
    frameMs: 250,
    watch: () => scenario.crowd.meetings.forEach((pair) => meetings.add(pair.join())),
  });
  [
    [NpcId.CELINA, NpcId.NILO],
    [NpcId.CORA, NpcId.PINGO],
    [NpcId.NILO, NpcId.BREU],
    [NpcId.AMORA, NpcId.JASMIM],
    [NpcId.TICO, NpcId.PINGO],
  ].forEach((pair) => assert.ok(meetings.has(pair.join()), pair.join()));
});

test('quem está ao alcance da conversa espera parado enquanto o jogador fica perto', () => {
  const scenario = startCrowd();
  const { crowd } = scenario;
  while (crowd.find(NpcId.TICO).activity !== Activity.WALKING) scenario.live(FRAME_MS);
  const { x, y } = crowd.find(NpcId.TICO);
  const player = { x: x + 28, y };
  scenario.live(60_000, { player });

  assert.equal(crowd.find(NpcId.TICO).x, x);
  assert.equal(resolveInteraction(player, { villagers: crowd.villagers }).npcId, NpcId.TICO);
  assert.equal(crowd.find(NpcId.AMORA), null);
});

test('ao voltar para a região, cada morador continua de onde estava', () => {
  const scenario = startCrowd();
  scenario.live(20_000);
  const returned = startCrowd({ clock: scenario.now, routines: scenario.crowd.routines });

  assert.deepEqual(returned.crowd.villagers, scenario.crowd.villagers);
});

test('a atividade do momento acompanha a agenda', () => {
  assert.equal(startCrowd().crowd.doingOf(NpcId.TICO), Doing.WORK);
  const lunch = startCrowd({ clock: at(13, 30), regionId: RegionId.CANTINA });
  assert.equal(lunch.crowd.doingOf(NpcId.TICO), Doing.MEAL);
  assert.equal(lunch.crowd.doingOf(NpcId.CORA), null);
});
