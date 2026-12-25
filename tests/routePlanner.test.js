import assert from 'node:assert/strict';
import { test } from 'node:test';
import { Doing } from '../src/domain/agendaBlocks.js';
import { routeOf } from '../src/domain/npcAgenda.js';
import { advanceRoutine, createRoutine, isOnRoute } from '../src/domain/npcRoutine.js';
import { NpcId } from '../src/domain/npcs.js';
import { NPC_AGENDAS } from '../src/domain/npcSchedules.js';
import { findPoints } from '../src/domain/points.js';
import { RegionId } from '../src/domain/regions.js';
import { findPath, findPortals, planRoute, planTrip } from '../src/domain/routePlanner.js';
import { regionMapOf } from '../src/domain/regionMaps.js';
import { createWorldMap } from '../src/domain/worldMap.js';
import { reachableTiles, tileKey } from './support/reachableTiles.js';

const tilesBetween = (from, to) => {
  const length = Math.max(Math.abs(to.column - from.column), Math.abs(to.row - from.row));
  return Array.from({ length: length + 1 }, (_, index) => ({
    column: from.column + Math.sign(to.column - from.column) * index,
    row: from.row + Math.sign(to.row - from.row) * index,
  }));
};

const routesOf = (npcId) => NPC_AGENDAS[npcId].map((_, index) => routeOf(npcId, index));
const allRoutes = Object.keys(NPC_AGENDAS).flatMap((npcId) =>
  routesOf(npcId).map((route, index) => [`${npcId} ${index}`, route]),
);
const allCommutes = Object.keys(NPC_AGENDAS).flatMap((npcId) => {
  const routes = routesOf(npcId);
  return routes.map((route, index) => [
    `${npcId} até ${index}`,
    planTrip(routes.at(index - 1).at(-1), route[0]),
  ]);
});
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
  allCommutes.forEach(([npcId, route]) =>
    route.slice(0, -1).forEach((stop, index) => {
      const next = route[index + 1];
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
  const route = routeOf(NpcId.TICO, 1);
  const routine = createRoutine(route);
  assert.equal(isOnRoute(routine, route), true);
  assert.equal(isOnRoute({ ...routine, y: routine.y + 40 }, route), false);
  assert.equal(isOnRoute({ ...routine, stopIndex: route.length }, route), false);
});

test('ninguém descansa em cima de uma passagem nem na frente de um ponto de interesse', () => {
  const PASSAGE_CLEARANCE = 2;
  const POINT_CLEARANCE = 1;
  Object.entries(NPC_AGENDAS).forEach(([npcId, agenda]) =>
    agenda.filter(({ doing }) => doing !== Doing.HOME).flatMap(({ stops }) => stops).forEach(({ regionId, column, row }) => {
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

test('compromissos e deslocamentos têm caminho livre, em trechos retos', () => {
  const reachable = new Map();
  const reachableIn = (regionId) => {
    if (!reachable.has(regionId)) reachable.set(regionId, reachableTiles(regionMapOf(regionId)));
    return reachable.get(regionId);
  };
  const isBlocked = (regionId) => (tile) => !reachableIn(regionId).has(tileKey(tile));
  const loops = allRoutes.map(([label, route]) => [label, [...route, route[0]]]);

  [...loops, ...allCommutes].forEach(([label, route]) =>
    route.slice(0, -1).forEach((from, index) => {
      const to = route[index + 1];
      if (from.regionId !== to.regionId) return;
      assert.ok(from.column === to.column || from.row === to.row, `${label} ${index}`);
      assert.deepEqual(tilesBetween(from, to).filter(isBlocked(from.regionId)), [], `${label} ${index}`);
    }),
  );
});
