import { createEconomy } from './commerce.js';
import { createExploration } from './exploration.js';
import { createInventory } from './inventory.js';
import { ItemId } from './items.js';

export const INVENTORY_CAPACITY = 12;

const STARTING_ITEMS = Object.freeze([
  Object.freeze({ itemId: ItemId.HOE, quantity: 1 }),
  Object.freeze({ itemId: ItemId.WATERING_CAN, quantity: 1 }),
  Object.freeze({ itemId: ItemId.TURNIP_SEEDS, quantity: 15 }),
  Object.freeze({ itemId: ItemId.PUMPKIN_SEEDS, quantity: 10 }),
]);

export const createGameState = () => ({
  plots: new Map(),
  inventory: createInventory(INVENTORY_CAPACITY, STARTING_ITEMS),
  selectedSlot: 0,
  economy: createEconomy(),
  quests: {},
  metNpcs: [],
  routines: {},
  exploration: createExploration(),
  location: null,
});
