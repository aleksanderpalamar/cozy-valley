import assert from 'node:assert/strict';
import { test } from 'node:test';
import { NPC_ROUTES } from '../src/domain/npcRoutes.js';
import { advanceRoutine, createRoutine, isOnRoute } from '../src/domain/npcRoutine.js';
import { NpcId } from '../src/domain/npcs.js';
import { NPC_SCHEDULES } from '../src/domain/npcSchedules.js';
import { findPoints } from '../src/domain/points.js';
import { RegionId } from '../src/domain/regions.js';
import { findPath, findPortals, planRoute } from '../src/domain/routePlanner.js';
import { createWorldMap } from '../src/domain/worldMap.js';

const mapFrom = (rows) => createWorldMap(rows).map;

test('o caminho contorna obstáculos e só anda em linha reta', () => {
  const path = findPath(mapFrom(['@X...', '.X.X.', '...X.']), { column: 0, row: 0 }, { column: 4, row: 2 });
  assert.deepEqual(path, [
    { column: 0, row: 0 },
    { column: 0, row: 2 },
    { column: 2, row: 2 },
    { column: 2, row: 0 },
    { column: 4, row: 0 },
    { column: 4, row: 2 },
  ]);
});

test('entre dois trajetos parecidos, prefere a trilha', () => {
  const path = findPath(mapFrom(['@....', 'ppppp']), { column: 0, row: 0 }, { column: 4, row: 0 });
  assert.deepEqual(path.map(({ row }) => row), [0, 1, 1, 0]);
});

test('sem passagem, não inventa caminho', () => {
  assert.equal(findPath(mapFrom(['@X.']), { column: 0, row: 0 }, { column: 2, row: 0 }), null);
});

test('uma rota entre regiões passa pelas portas e saídas que as ligam', () => {
  const route = planRoute([
    { regionId: RegionId.RUINS, column: 30, row: 23, pauseMs: 1000 },
    { regionId: RegionId.LIBRARY, column: 20, row: 13, pauseMs: 1000 },
  ]);
  const visited = route.map(({ regionId }) => regionId).filter((id, index, all) => id !== all[index - 1]);
  assert.deepEqual(visited, [
    RegionId.RUINS,
    RegionId.ROAD,
    RegionId.VILLAGE,
    RegionId.LIBRARY,
    RegionId.VILLAGE,
    RegionId.ROAD,
    RegionId.RUINS,
  ]);
});

test('os moradores só trocam de região por uma passagem que existe', () => {
  const isSameTile = (first, second) => first.column === second.column && first.row === second.row;
  let crossings = 0;
  Object.entries(NPC_ROUTES).forEach(([npcId, route]) =>
    route.forEach((stop, index) => {
      const next = route[(index + 1) % route.length];
      if (stop.regionId === next.regionId) return;
      crossings += 1;
      const portal = findPortals(stop.regionId).find(
        ({ regionId, tile, arrival }) =>
          regionId === next.regionId && isSameTile(tile, stop) && isSameTile(arrival, next),
      );
      assert.ok(portal, `${npcId} ${index}`);
    }),
  );
  assert.ok(crossings >= 10);
});

test('ao fim do trecho, o morador reaparece do outro lado da passagem', () => {
  const route = [
    { regionId: RegionId.VILLAGE, column: 63, row: 22, pauseMs: 0 },
    { regionId: RegionId.BEACH, column: 2, row: 20, pauseMs: 0 },
  ];
  const crossed = advanceRoutine(createRoutine(route), route, 16, { isSolid: () => false, visitor: null });
  assert.equal(route[crossed.stopIndex].regionId, RegionId.BEACH);
  assert.equal(crossed.x, 2.5 * 16);
});

test('uma posição guardada só vale se ainda estiver sobre a rota', () => {
  const route = NPC_ROUTES[NpcId.TICO];
  const routine = createRoutine(route);
  assert.equal(isOnRoute(routine, route), true);
  assert.equal(isOnRoute({ ...routine, y: routine.y + 40 }, route), false);
  assert.equal(isOnRoute({ ...routine, stopIndex: route.length }, route), false);
});

test('ninguém descansa em cima de uma passagem nem na frente de um ponto de interesse', () => {
  const PASSAGE_CLEARANCE = 2;
  const POINT_CLEARANCE = 1;
  Object.entries(NPC_SCHEDULES).forEach(([npcId, stops]) =>
    stops.forEach(({ regionId, column, row }) => {
      const distanceTo = (x, y) => Math.hypot(column - x, row - y);
      findPortals(regionId).forEach(({ tile }) =>
        assert.ok(distanceTo(tile.column, tile.row) >= PASSAGE_CLEARANCE, `${npcId} ${column},${row}`),
      );
      findPoints(regionId).forEach(({ x, y, pointId }) =>
        assert.ok(distanceTo(x / 16 - 0.5, y / 16 - 0.5) >= POINT_CLEARANCE, `${npcId} ${pointId}`),
      );
    }),
  );
});
