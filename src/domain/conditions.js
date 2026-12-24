import { countItem } from './inventory.js';
import { QuestStatus } from './questIds.js';

const hasAll = (known, required = []) => required.every((entry) => known.includes(entry));

const hasCompleted = (quests, required = []) =>
  required.every((questId) => quests[questId] === QuestStatus.COMPLETED);

const raises = ({ animals }, speciesId) =>
  animals.some((animal) => animal.speciesId === speciesId);

export const isMet = ({ quests, exploration, inventory, homestead }, when = {}, scene = {}) => {
  if (!hasAll(exploration.facts, when.facts)) return false;
  if (!hasCompleted(quests, when.completed)) return false;
  if (when.carries && countItem(inventory, when.carries) === 0) return false;
  if (when.raises && !raises(homestead, when.raises)) return false;
  if (when.regionId && when.regionId !== scene.regionId) return false;
  return !when.near || Boolean(scene.companions?.includes(when.near));
};

export const resolvePage = (state, pages, scene) =>
  pages.findLast(({ when }) => isMet(state, when, scene)) ?? pages[0];
