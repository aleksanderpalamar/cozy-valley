import { Direction } from './direction.js';
import { NPC_SCHEDULES } from './npcSchedules.js';
import { NpcId } from './npcs.js';
import { RegionId } from './regionIds.js';
import { planRoute } from './routePlanner.js';

const DELIVERY_MS = 2600;

const stop = (column, row, pauseMs = 0, facing = null) =>
  Object.freeze({ column, row, pauseMs, facing, isDelivery: false });

const delivery = (column, row) =>
  Object.freeze({ column, row, pauseMs: DELIVERY_MS, facing: Direction.UP, isDelivery: true });

const through = (...corners) => corners.map(([column, row]) => stop(column, row));

const within = (regionId, stops) =>
  Object.freeze(stops.map((details) => Object.freeze({ regionId, ...details })));

const plannedRoutes = Object.fromEntries(
  Object.entries(NPC_SCHEDULES).map(([npcId, stops]) => [npcId, planRoute(stops)]),
);

export const NPC_ROUTES = Object.freeze({
  [NpcId.BENTO]: within(RegionId.VILLAGE, [
    stop(25, 22, 7000, Direction.DOWN),
    stop(25, 22, 2600, Direction.UP),
    stop(25, 22, 4000, Direction.DOWN),
    stop(25, 22, 1600, Direction.LEFT),
    stop(25, 22, 1600, Direction.RIGHT),
  ]),
  [NpcId.AMORA]: within(RegionId.CANTINA, [
    stop(10, 11, 4500, Direction.UP),
    stop(12, 11, 3500, Direction.DOWN),
    stop(13, 11, 2600, Direction.UP),
    ...through([16, 11]),
    stop(16, 13, 3500, Direction.DOWN),
    ...through([16, 11]),
  ]),
  [NpcId.TICO]: within(RegionId.VILLAGE, [
    stop(46, 16, 3500, Direction.DOWN),
    ...through([47, 16], [47, 23], [33, 23], [33, 12]),
    delivery(31, 12),
    ...through([32, 12], [32, 22], [29, 22], [29, 24], [21, 24], [21, 21], [20, 21], [20, 15]),
    delivery(18, 15),
    ...through([20, 15], [20, 21], [21, 21], [21, 24], [29, 24], [29, 36], [26, 36], [26, 37]),
    ...through([14, 37], [14, 35]),
    delivery(13, 35),
    ...through([14, 35], [14, 37], [26, 37], [26, 36], [29, 36], [29, 30], [33, 30], [33, 36]),
    ...through([35, 36], [35, 38], [36, 38], [36, 39], [46, 39], [46, 37]),
    delivery(45, 37),
    ...through([46, 37], [46, 39], [36, 39], [36, 38], [35, 38], [35, 36], [33, 36], [33, 29]),
    ...through([38, 29], [38, 23], [47, 23], [47, 16]),
  ]),
  ...plannedRoutes,
});

export const locateNpc = (npcId, routines) => {
  const route = NPC_ROUTES[npcId];
  return route[routines[npcId]?.stopIndex ?? 0].regionId;
};
