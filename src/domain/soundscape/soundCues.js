import { isTool } from '../durability.js';
import { ItemId } from '../items.js';
import { GAME_MINUTE } from '../time/timeConfig.js';
import { timeBetween } from '../time/clock.js';

export const SoundCue = Object.freeze({
  STEP: 'step',
  TOOL: 'tool',
  WATER: 'water',
  PICKUP: 'pickup',
  COIN: 'coin',
});

const WATER_TOOLS = Object.freeze([ItemId.WATERING_CAN, ItemId.FISHING_ROD]);
const LONGEST_MOMENT = 10 * GAME_MINUTE;
const STEP_TILES = 1.3;
const LEAP_TILES = 1;

const isSameMoment = (state, previous) =>
  state.protagonist === previous.protagonist &&
  Math.abs(timeBetween(previous.clock, state.clock)) <= LONGEST_MOMENT;

const listTools = (inventory) => inventory.filter((slot) => slot !== null && isTool(slot.itemId));

const wasUsed = (tool, inventory) => {
  const current = inventory.find((slot) => slot?.toolId === tool.toolId);
  return current === undefined ? tool.durability === 1 : current.durability < tool.durability;
};

const wasFilled = (tool, inventory) =>
  inventory.some((slot) => slot?.toolId === tool.toolId && slot.water > tool.water);

const listToolCues = (inventory, previous) =>
  listTools(previous).flatMap((tool) => {
    if (wasFilled(tool, inventory)) return [SoundCue.WATER];
    if (!wasUsed(tool, inventory)) return [];
    return [WATER_TOOLS.includes(tool.itemId) ? SoundCue.WATER : SoundCue.TOOL];
  });

const countItems = (inventory) => inventory.reduce((sum, slot) => sum + (slot?.quantity ?? 0), 0);

const listInventoryCues = ({ inventory }, previous) => {
  if (inventory === previous.inventory) return [];
  const hasGained = countItems(inventory) > countItems(previous.inventory);
  return [...listToolCues(inventory, previous.inventory), ...(hasGained ? [SoundCue.PICKUP] : [])];
};

export const listSoundCues = (state, previous) => {
  if (!isSameMoment(state, previous)) return [];
  const hasTraded = state.economy.balance !== previous.economy.balance;
  return [...listInventoryCues(state, previous), ...(hasTraded ? [SoundCue.COIN] : [])];
};

const strideOf = ({ location }, previous) => {
  if (location === null || previous.location === null) return 0;
  if (location === previous.location || location.regionId !== previous.location.regionId) return 0;
  const { column, row } = previous.location;
  const tiles = Math.hypot(location.column - column, location.row - row);
  return tiles > LEAP_TILES ? 0 : tiles;
};

export const createFootsteps = () => {
  let walked = 0;
  return {
    follow(state, previous) {
      walked += strideOf(state, previous);
      if (walked < STEP_TILES) return false;
      walked -= STEP_TILES;
      return true;
    },
  };
};
