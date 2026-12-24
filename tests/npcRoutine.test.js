import assert from 'node:assert/strict';
import { test } from 'node:test';
import { Direction } from '../src/domain/direction.js';
import { Activity } from '../src/domain/movement.js';
import { NPC_ROUTES, locateNpc } from '../src/domain/npcRoutes.js';
import { NPC_SPEED, advanceRoutine, createRoutine, isDelivering } from '../src/domain/npcRoutine.js';
import { NpcId } from '../src/domain/npcs.js';
import { findDoors } from '../src/domain/doors.js';
import { RegionId, createRegionMap } from '../src/domain/regions.js';
import { TILE_SIZE } from '../src/domain/terrain.js';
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

const regionOf = (npcId) => locateNpc(npcId, {});

const reachableByRegion = new Map();
const reachableIn = (regionId) => {
  if (!reachableByRegion.has(regionId)) {
    reachableByRegion.set(regionId, reachableTiles(createRegionMap(regionId).map));
  }
  return reachableByRegion.get(regionId);
};

const tilesBetween = (from, to) => {
  const length = Math.max(Math.abs(to.column - from.column), Math.abs(to.row - from.row));
  return Array.from({ length: length + 1 }, (_, index) => ({
    column: from.column + Math.sign(to.column - from.column) * index,
    row: from.row + Math.sign(to.row - from.row) * index,
  }));
};

test('cada morador tem uma rota livre de obstáculos, em trechos retos', () => {
  assert.deepEqual(Object.keys(NPC_ROUTES).sort(), Object.values(NpcId).sort());
  Object.entries(NPC_ROUTES).forEach(([npcId, stops]) => {
    stops.forEach((from, index) => {
      const to = stops[(index + 1) % stops.length];
      if (from.regionId !== to.regionId) return;
      const reachable = reachableIn(from.regionId);
      assert.ok(from.column === to.column || from.row === to.row, `${npcId} ${index}`);
      const blocked = tilesBetween(from, to).filter((tile) => !reachable.has(tileKey(tile)));
      assert.deepEqual(blocked, [], `${npcId} ${index}`);
    });
  });
});

test('a cozinheira fica na cantina e o feirante não sai da barraca', () => {
  const tiles = new Set(NPC_ROUTES[NpcId.BENTO].map(tileKey));

  assert.equal(regionOf(NpcId.AMORA), RegionId.CANTINA);
  assert.equal(regionOf(NpcId.BENTO), RegionId.VILLAGE);
  assert.equal(tiles.size, 1);
});

test('o carteiro entrega em todas as outras casas da vila, ao lado da porta', () => {
  const { map } = createRegionMap(RegionId.VILLAGE);
  const doors = findDoors(RegionId.VILLAGE, map).filter(
    ({ destination }) => destination.regionId !== RegionId.POST_OFFICE,
  );
  const deliveries = NPC_ROUTES[NpcId.TICO].filter(({ isDelivery }) => isDelivery);
  const isBeside = (door) => (stop) => {
    const x = (stop.column + 0.5) * TILE_SIZE;
    const y = (stop.row + 0.5) * TILE_SIZE;
    return Math.abs(x - door.x) <= 2 * TILE_SIZE && Math.abs(y - door.y) <= TILE_SIZE;
  };

  assert.equal(deliveries.length, doors.length);
  doors.forEach((door) => assert.equal(deliveries.filter(isBeside(door)).length, 1));
  deliveries.forEach(({ pauseMs, facing }) => {
    assert.ok(pauseMs >= 1500);
    assert.equal(facing, Direction.UP);
  });
});

test('só está entregando durante a pausa em uma porta', () => {
  const mail = [{ column: 1, row: 1, pauseMs: 100, isDelivery: true }, { column: 3, row: 1, pauseMs: 0 }];
  const resting = createRoutine(mail);
  const walking = advanceRoutine(advanceRoutine(resting, mail, 100, free), mail, 50, free);

  assert.equal(isDelivering(resting, mail), true);
  assert.equal(isDelivering(walking, mail), false);
});

test('perto de uma passagem, não para para não bloquear a porta, a não ser que esteja conversando', () => {
  const leaving = [
    { regionId: 'cantina', column: 1, row: 1, pauseMs: 0 },
    { regionId: 'cantina', column: 2, row: 1, pauseMs: 0 },
    { regionId: 'cantina', column: 2, row: 2, pauseMs: 0 },
    { regionId: 'village', column: 9, row: 9, pauseMs: 0 },
  ];
  const routine = createRoutine(leaving);
  const visitor = { x: routine.x, y: routine.y + 10 };
  const passing = advanceRoutine(routine, leaving, 100, { ...free, visitor });
  const talking = advanceRoutine(routine, leaving, 100, { ...free, visitor, isEngaged: true });

  assert.ok(passing.x > routine.x);
  assert.equal(talking.x, routine.x);
});
