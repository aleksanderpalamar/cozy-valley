import { countItem } from './inventory.js';
import { QuestStatus } from './questIds.js';
import { periodOf } from './time/dayPeriod.js';

const hasAll = (known, required = []) => required.every((entry) => known.includes(entry));

const hasCompleted = (quests, required = []) =>
  required.every((questId) => quests[questId] === QuestStatus.COMPLETED);

const raises = ({ animals }, speciesId) =>
  animals.some((animal) => animal.speciesId === speciesId);

const isTimely = (clock, { periods, fromDay = 0 }) =>
  clock.day >= fromDay && (!periods || periods.includes(periodOf(clock)));

export const isMet = (state, when = {}, scene = {}) => {
  const { quests, exploration, inventory, homestead, clock } = state;
  if (!hasAll(exploration.facts, when.facts)) return false;
  if (!hasCompleted(quests, when.completed)) return false;
  if (when.carries && countItem(inventory, when.carries) === 0) return false;
  if (when.raises && !raises(homestead, when.raises)) return false;
  if (!isTimely(clock, when)) return false;
  if (when.regionId && when.regionId !== scene.regionId) return false;
  return !when.near || Boolean(scene.companions?.includes(when.near));
};

export const resolvePage = (state, pages, scene) =>
  pages.findLast(({ when }) => isMet(state, when, scene)) ?? pages[0];
