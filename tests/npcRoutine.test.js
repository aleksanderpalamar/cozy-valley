import assert from 'node:assert/strict';
import { test } from 'node:test';
import { Direction } from '../src/domain/direction.js';
import { Activity } from '../src/domain/movement.js';
import { NPC_ROUTES } from '../src/domain/npcRoutes.js';
import { NPC_SPEED, advanceRoutine, createRoutine } from '../src/domain/npcRoutine.js';
import { NpcId } from '../src/domain/npcs.js';
import { REGIONS, RegionId } from '../src/domain/regions.js';
import { TILE_SIZE } from '../src/domain/terrain.js';
import { createWorldMap } from '../src/domain/worldMap.js';
import { reachableTiles, tileKey } from './support/reachableTiles.js';

const route = [
  { column: 1, row: 1, pauseMs: 100 },
  { column: 3, row: 1, pauseMs: 200 },
];
const free = { isSolid: () => false, visitor: null };
const legMs = ((2 * TILE_SIZE) / NPC_SPEED) * 1000;

test('começa na primeira parada, em pausa', () => {
  const routine = createRoutine(route);

  assert.equal(routine.x, 1.5 * TILE_SIZE);
  assert.equal(routine.activity, Activity.IDLE);
  assert.equal(advanceRoutine(routine, route, 60, free).x, routine.x);
});

test('depois da pausa caminha até a próxima parada, virado para ela', () => {
  const rested = advanceRoutine(createRoutine(route), route, 100, free);
  const walking = advanceRoutine(rested, route, legMs / 2, free);

  assert.equal(walking.activity, Activity.WALKING);
  assert.equal(walking.facing, Direction.RIGHT);
  assert.ok(Math.abs(walking.x - 2.5 * TILE_SIZE) < 0.01);
});

test('ao chegar, descansa e depois volta ao início da rota', () => {
  let routine = advanceRoutine(createRoutine(route), route, 100, free);
  routine = advanceRoutine(routine, route, legMs + 1, free);
  assert.equal(routine.x, 3.5 * TILE_SIZE);
  assert.equal(routine.activity, Activity.IDLE);

  routine = advanceRoutine(routine, route, 200, free);
  routine = advanceRoutine(routine, route, legMs / 2, free);
  assert.equal(routine.facing, Direction.LEFT);
});

test('não atravessa um obstáculo no caminho', () => {
  const isSolid = ({ column }) => column >= 2;
  let routine = createRoutine(route);
  for (let elapsed = 0; elapsed < legMs * 2; elapsed += 16) {
    routine = advanceRoutine(routine, route, 16, { isSolid, visitor: null });
  }

  assert.ok(routine.x < 2 * TILE_SIZE);
  assert.equal(routine.activity, Activity.IDLE);
});

test('para e olha para quem chega perto, retomando a rota depois', () => {
  const rested = advanceRoutine(createRoutine(route), route, 100, free);
  const visitor = { x: rested.x, y: rested.y + 20 };
  const attentive = advanceRoutine(rested, route, 500, { ...free, visitor });

  assert.equal(attentive.x, rested.x);
  assert.equal(attentive.activity, Activity.IDLE);
  assert.equal(attentive.facing, Direction.DOWN);
  assert.ok(advanceRoutine(attentive, route, 100, free).x > rested.x);
});

test('cada morador tem uma rota livre de obstáculos, em trechos retos', () => {
  const { map } = createWorldMap(REGIONS[RegionId.VILLAGE].rows);
  const reachable = reachableTiles(map);
  const tilesBetween = (from, to) => {
    const length = Math.max(Math.abs(to.column - from.column), Math.abs(to.row - from.row));
    return Array.from({ length: length + 1 }, (_, index) => ({
      column: from.column + Math.sign(to.column - from.column) * index,
      row: from.row + Math.sign(to.row - from.row) * index,
    }));
  };

  assert.deepEqual(Object.keys(NPC_ROUTES).sort(), Object.values(NpcId).sort());
  Object.values(NPC_ROUTES).forEach((stops) => {
    assert.ok(stops.length >= 3);
    stops.forEach((from, index) => {
      const to = stops[(index + 1) % stops.length];
      assert.ok(from.column === to.column || from.row === to.row);
      const blocked = tilesBetween(from, to).filter((tile) => !reachable.has(tileKey(tile)));
      assert.deepEqual(blocked, []);
    });
  });
});
