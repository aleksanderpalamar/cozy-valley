import { createEconomy } from './commerce.js';
import { createExploration } from './exploration.js';
import { createHomestead } from './homestead.js';
import { createInventory } from './inventory.js';
import { ItemId } from './items.js';
import { createLand } from './land.js';
import { createClock } from './time/clock.js';

export const HOTBAR_SIZE = 12;
export const INVENTORY_CAPACITY = 2 * HOTBAR_SIZE;

const STARTING_ITEMS = Object.freeze([
  Object.freeze({ itemId: ItemId.HOE, quantity: 1 }),
  Object.freeze({ itemId: ItemId.WATERING_CAN, quantity: 1 }),
  Object.freeze({ itemId: ItemId.TURNIP_SEEDS, quantity: 15 }),
  Object.freeze({ itemId: ItemId.PUMPKIN_SEEDS, quantity: 10 }),
]);

export const createGameState = () => ({
  clock: createClock(),
  plots: new Map(),
  inventory: createInventory(INVENTORY_CAPACITY, STARTING_ITEMS),
  selectedSlot: 0,
  economy: createEconomy(),
  quests: {},
  metNpcs: [],
  routines: {},
  exploration: createExploration(),
  land: createLand(),
  homestead: createHomestead(),
  location: null,
});
