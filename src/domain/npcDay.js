import {
  findBlockIndex,
  isLastBlock,
  isRetreat,
  minutesIntoBlock,
  routeOf,
} from './npcAgenda.js';
import { advanceRoutine, createRoutine, isDelivering, isOnRoute, tileAt } from './npcRoutine.js';
import { planTrip } from './routePlanner.js';

export const NpcMode = Object.freeze({ SETTLED: 'settled', COMMUTING: 'commuting' });

const LATE_DEPARTURE_MINUTES = 30;

const enterRegion = (npc) => ({ ...npc, regionId: npc.route[npc.stopIndex].regionId });

const settle = (npcId, blockIndex, habits) => {
  const route = routeOf(npcId, blockIndex, habits);
  return enterRegion({
    npcId,
    blockIndex,
    mode: NpcMode.SETTLED,
    route,
    ...createRoutine(route),
  });
};

const depart = (npc, blockIndex, habits) => {
  const [destination] = routeOf(npc.npcId, blockIndex, habits);
  const start = { regionId: npc.regionId, ...tileAt(npc) };
  return {
    ...npc,
    blockIndex,
    mode: NpcMode.COMMUTING,
    route: planTrip(start, destination),
    stopIndex: 0,
    restMs: 0,
  };
};

const hasArrived = ({ mode, route, stopIndex }) =>
  mode === NpcMode.COMMUTING && stopIndex === route.length - 1;

export const placeNpc = (npcId, clock, habits = []) =>
  settle(npcId, findBlockIndex(npcId, clock), habits);

const isStillValid = (npcId, { blockIndex }, clock) =>
  blockIndex === findBlockIndex(npcId, clock) ||
  (isLastBlock(npcId, blockIndex, clock) &&
    minutesIntoBlock(npcId, clock) <= LATE_DEPARTURE_MINUTES);

const hasNewPlans = ({ npcId, blockIndex, mode, route }, habits) =>
  mode === NpcMode.SETTLED && route !== routeOf(npcId, blockIndex, habits);

const isAtDestination = ({ npcId, blockIndex, route }, habits) => {
  const [destination] = routeOf(npcId, blockIndex, habits);
  const { regionId, column, row } = route.at(-1);
  return (
    regionId === destination.regionId &&
    column === destination.column &&
    row === destination.row
  );
};

const followAgenda = (npc, clock, habits) => {
  const { npcId, blockIndex } = npc;
  const currentIndex = findBlockIndex(npcId, clock);
  if (currentIndex === blockIndex) {
    return hasNewPlans(npc, habits) ? depart(npc, currentIndex, habits) : npc;
  }
  return isStillValid(npcId, npc, clock)
    ? depart(npc, currentIndex, habits)
    : placeNpc(npcId, clock, habits);
};

export const resumeNpc = (npcId, saved, clock, habits = []) => {
  if (!saved || !isStillValid(npcId, saved, clock)) return placeNpc(npcId, clock, habits);
  if (saved.mode === NpcMode.COMMUTING) {
    return depart({ npcId, ...saved }, saved.blockIndex, habits);
  }
  const route = routeOf(npcId, saved.blockIndex, habits);
  return isOnRoute(saved, route)
    ? enterRegion({ npcId, ...saved, route })
    : placeNpc(npcId, clock, habits);
};

export const advanceNpc = (npc, clock, elapsedMs, surroundings, habits = []) => {
  const current = followAgenda(npc, clock, habits);
  const moved = enterRegion({
    ...current,
    ...advanceRoutine(current, current.route, elapsedMs, surroundings),
  });
  if (!hasArrived(moved)) return moved;
  if (!isAtDestination(moved, habits)) return depart(moved, moved.blockIndex, habits);
  return { ...settle(npc.npcId, moved.blockIndex, habits), facing: moved.facing };
};

export const isAtHome = ({ npcId, blockIndex, mode }) =>
  mode === NpcMode.SETTLED && isRetreat(npcId, blockIndex);

export const isHandingLetter = ({ mode, route, ...npc }) =>
  mode === NpcMode.SETTLED && isDelivering(npc, route);

export const locateNpc = (npcId, { routines, clock }, habits = []) => {
  const npc = routines[npcId]
    ? { npcId, ...routines[npcId] }
    : placeNpc(npcId, clock, habits);
  return isAtHome(npc) ? null : npc.regionId;
};
