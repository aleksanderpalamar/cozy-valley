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

const settle = (npcId, blockIndex) => {
  const route = routeOf(npcId, blockIndex);
  return enterRegion({
    npcId,
    blockIndex,
    mode: NpcMode.SETTLED,
    route,
    ...createRoutine(route),
  });
};

const depart = (npc, blockIndex) => {
  const [destination] = routeOf(npc.npcId, blockIndex);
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

export const placeNpc = (npcId, clock) => settle(npcId, findBlockIndex(npcId, clock));

const isStillValid = (npcId, { blockIndex }, clock) =>
  blockIndex === findBlockIndex(npcId, clock) ||
  (isLastBlock(npcId, blockIndex, clock) &&
    minutesIntoBlock(npcId, clock) <= LATE_DEPARTURE_MINUTES);

const followAgenda = (npc, clock) => {
  const { npcId, blockIndex } = npc;
  const currentIndex = findBlockIndex(npcId, clock);
  if (currentIndex === blockIndex) return npc;
  return isStillValid(npcId, npc, clock) ? depart(npc, currentIndex) : placeNpc(npcId, clock);
};

export const resumeNpc = (npcId, saved, clock) => {
  if (!saved || !isStillValid(npcId, saved, clock)) return placeNpc(npcId, clock);
  if (saved.mode === NpcMode.COMMUTING) return depart({ npcId, ...saved }, saved.blockIndex);
  const route = routeOf(npcId, saved.blockIndex);
  return isOnRoute(saved, route)
    ? enterRegion({ npcId, ...saved, route })
    : placeNpc(npcId, clock);
};

export const advanceNpc = (npc, clock, elapsedMs, surroundings) => {
  const current = followAgenda(npc, clock);
  const moved = enterRegion({
    ...current,
    ...advanceRoutine(current, current.route, elapsedMs, surroundings),
  });
  return hasArrived(moved) ? { ...settle(npc.npcId, moved.blockIndex), facing: moved.facing } : moved;
};

export const isAtHome = ({ npcId, blockIndex, mode }) =>
  mode === NpcMode.SETTLED && isRetreat(npcId, blockIndex);

export const isHandingLetter = ({ mode, route, ...npc }) =>
  mode === NpcMode.SETTLED && isDelivering(npc, route);

export const locateNpc = (npcId, { routines, clock }) => {
  const npc = routines[npcId] ? { npcId, ...routines[npcId] } : placeNpc(npcId, clock);
  return isAtHome(npc) ? null : npc.regionId;
};
