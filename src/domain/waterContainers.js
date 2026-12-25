import { ItemId } from './items.js';

const container = (capacity, servingWeight, serving) =>
  Object.freeze({ capacity, servingWeight, serving: Object.freeze(serving) });

export const CONTAINERS = Object.freeze({
  [ItemId.CANTEEN]: container(5, 200, { hydration: 20 }),
});

export const isContainer = (itemId) => itemId in CONTAINERS;

export const waterIn = (slot) => slot?.water ?? 0;

export const weighWater = (slot) =>
  isContainer(slot.itemId) ? CONTAINERS[slot.itemId].servingWeight * waterIn(slot) : 0;
