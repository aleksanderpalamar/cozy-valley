import { Condition, conditionOf, isTool } from '../durability.js';
import { parseSpotId } from '../harvesting.js';
import { ItemId } from '../items.js';
import { Need } from '../needsConfig.js';
import { isMature } from '../plots.js';
import { Prop } from '../props.js';
import { timeBetween } from '../time/clock.js';
import { GAME_MINUTE } from '../time/timeConfig.js';
import { findPropAt } from './footing.js';
import { SoundCue } from './soundCues.js';

const LONGEST_MOMENT = 10 * GAME_MINUTE;

const TOOL_CUES = Object.freeze({
  [ItemId.HOE]: SoundCue.TILL,
  [ItemId.AXE]: SoundCue.CHOP,
  [ItemId.PICKAXE]: SoundCue.MINE,
  [ItemId.WATERING_CAN]: SoundCue.POUR,
  [ItemId.HAMMER]: SoundCue.BUILD,
});

const COLLAPSE_CUES = Object.freeze({
  [Prop.TREE]: SoundCue.FELL,
  [Prop.ROCK]: SoundCue.CRUMBLE,
  [Prop.ORE]: SoundCue.CRUMBLE,
  [Prop.IRON_VEIN]: SoundCue.CRUMBLE,
  [Prop.SILVER_VEIN]: SoundCue.CRUMBLE,
  [Prop.GOLD_VEIN]: SoundCue.CRUMBLE,
  [Prop.RUBBLE]: SoundCue.CRUMBLE,
  [Prop.QUARTZ_VEIN]: SoundCue.CRYSTAL_BREAK,
  [Prop.ROSE_QUARTZ_VEIN]: SoundCue.CRYSTAL_BREAK,
  [Prop.AMETHYST_VEIN]: SoundCue.CRYSTAL_BREAK,
  [Prop.TOURMALINE_VEIN]: SoundCue.CRYSTAL_BREAK,
  [Prop.TOPAZ_VEIN]: SoundCue.CRYSTAL_BREAK,
});

export const isSameMoment = (state, previous) =>
  state.protagonist === previous.protagonist &&
  Math.abs(timeBetween(previous.clock, state.clock)) <= LONGEST_MOMENT;

const present = (cues) => cues.filter((cue) => cue !== null);

const wearOf = (tool, current) => {
  if (current === undefined) return tool.durability === 1 ? SoundCue.BREAK : null;
  const isTired = conditionOf(current) === Condition.LOW && conditionOf(tool) !== Condition.LOW;
  return isTired ? SoundCue.WEAR : null;
};

const hasBroken = (slot, inventory) =>
  slot?.durability === 1 && !inventory.some((other) => other?.toolId === slot.toolId);

const listToolCues = ({ inventory }, previous) =>
  previous.inventory
    .filter((slot) => slot !== null && isTool(slot.itemId))
    .flatMap((tool) => {
      const current = inventory.find((slot) => slot?.toolId === tool.toolId);
      const wear = wearOf(tool, current);
      const isUsed = wear !== null || (current && current.durability < tool.durability);
      return isUsed ? present([TOOL_CUES[tool.itemId] ?? null, wear]) : [];
    });

const listCollapseCues = ({ land }, previous) => {
  if (land === previous.land) return [];
  const spotId = Object.keys(land.cleared).find((id) => !(id in previous.land.cleared));
  if (spotId === undefined) return [];
  const { regionId, tile } = parseSpotId(spotId);
  return present([COLLAPSE_CUES[findPropAt(regionId, tile)?.type] ?? null]);
};

const sumItems = (inventory) => {
  const amounts = new Map();
  inventory.forEach((slot) => {
    if (slot !== null) amounts.set(slot.itemId, (amounts.get(slot.itemId) ?? 0) + slot.quantity);
  });
  return amounts;
};

const compareItems = (inventory, previous) => {
  const now = sumItems(inventory);
  const before = sumItems(previous.filter((slot) => !hasBroken(slot, inventory)));
  const itemIds = [...new Set([...now.keys(), ...before.keys()])];
  const changes = itemIds.map((itemId) => (now.get(itemId) ?? 0) - (before.get(itemId) ?? 0));
  return { hasGained: changes.some((change) => change > 0), hasLost: changes.some((change) => change < 0) };
};

const waterIn = (inventory) => inventory.reduce((sum, slot) => sum + (slot?.water ?? 0), 0);

const hasSown = ({ plots }, previous) =>
  [...plots].some(([key, { crop }]) => crop && !previous.plots.get(key)?.crop);

const hasReaped = ({ plots }, previous) =>
  [...previous.plots].some(([key, plot]) => isMature(plot) && !plots.get(key)?.crop);

const placesOf = ({ homestead }) =>
  homestead.buildings.map(({ buildingId, column, row }) => [buildingId, column, row]).join();

const hasRearranged = (state, previous) =>
  state.home.furniture !== previous.home.furniture ||
  (state.homestead.buildings !== previous.homestead.buildings &&
    state.homestead.buildings.length === previous.homestead.buildings.length &&
    placesOf(state) !== placesOf(previous));

const changedStorage = (state, previous) =>
  state.homeChest !== previous.homeChest ||
  hasRearranged(state, previous) ||
  state.homestead.buildings.some(({ buildingId, storage }) => {
    const before = previous.homestead.buildings.find((other) => other.buildingId === buildingId);
    return before !== undefined && before.storage !== storage;
  });

const hasFed = ({ homestead }, previous) =>
  homestead.buildings.some(({ buildingId, feed }) => {
    const before = previous.homestead.buildings.find((other) => other.buildingId === buildingId);
    return before !== undefined && feed > before.feed;
  });

const nameLoss = (state, previous) => {
  if (hasSown(state, previous)) return SoundCue.PLANT;
  if (hasFed(state, previous)) return SoundCue.FEED;
  const isFuller = Object.values(Need).some((need) => state.needs[need] > previous.needs[need]);
  return isFuller || state.stamina > previous.stamina ? SoundCue.EAT : null;
};

const nameGain = (state, previous) =>
  hasReaped(state, previous) ? SoundCue.HARVEST : SoundCue.PICKUP;

const nameItemCue = (state, previous) => {
  const { hasGained, hasLost } = compareItems(state.inventory, previous.inventory);
  const isErrand = state.quests !== previous.quests;
  if (hasGained && hasLost && !isErrand) return SoundCue.CRAFT;
  if (hasGained) return nameGain(state, previous);
  if (hasLost) return nameLoss(state, previous);
  return waterIn(state.inventory) > waterIn(previous.inventory) ? SoundCue.REFILL : null;
};

const isThirstQuenched = ({ needs }, previous) =>
  needs[Need.HYDRATION] > previous.needs[Need.HYDRATION];

export const listWorkCues = (state, previous) => {
  if (!isSameMoment(state, previous)) return [];
  if (state.home.level !== previous.home.level) return [SoundCue.BUILD];
  if (state.economy.balance !== previous.economy.balance) return [SoundCue.COIN];
  if (state.dining !== previous.dining) return [];
  if (changedStorage(state, previous)) return [SoundCue.STOW];
  const itemCue = state.inventory === previous.inventory ? null : nameItemCue(state, previous);
  if (itemCue === null && isThirstQuenched(state, previous)) return [SoundCue.DRINK];
  if (state.inventory === previous.inventory) return [];
  const work = [...listToolCues(state, previous), ...listCollapseCues(state, previous)];
  return present([...work, itemCue]);
};
