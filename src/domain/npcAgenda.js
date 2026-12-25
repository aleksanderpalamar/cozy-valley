import { Doing } from './agendaBlocks.js';
import { NPC_AGENDAS } from './npcSchedules.js';
import { planRoute } from './routePlanner.js';
import { minutesSince } from './time/clock.js';

const plannedRoutes = new Map();

export const findBlockIndex = (npcId, { minutes }) => {
  const agenda = NPC_AGENDAS[npcId];
  const index = agenda.findLastIndex(({ startsAt }) => minutes >= startsAt);
  return index === -1 ? agenda.length - 1 : index;
};

const findHabit = (habits, npcId, blockIndex) =>
  habits.find((habit) => habit.npcId === npcId && habit.blockIndex === blockIndex);

export const routeOf = (npcId, blockIndex, habits = []) => {
  const block = findHabit(habits, npcId, blockIndex) ?? NPC_AGENDAS[npcId][blockIndex];
  if (!plannedRoutes.has(block)) plannedRoutes.set(block, block.route ?? planRoute(block.stops));
  return plannedRoutes.get(block);
};

export const doingOf = ({ npcId, blockIndex }) => NPC_AGENDAS[npcId][blockIndex].doing;

export const isRetreat = (npcId, blockIndex) =>
  NPC_AGENDAS[npcId][blockIndex].doing === Doing.HOME;

export const isLastBlock = (npcId, blockIndex, clock) => {
  const { length } = NPC_AGENDAS[npcId];
  return (blockIndex + 1) % length === findBlockIndex(npcId, clock);
};

export const minutesIntoBlock = (npcId, clock) =>
  minutesSince(clock, NPC_AGENDAS[npcId][findBlockIndex(npcId, clock)].startsAt);
