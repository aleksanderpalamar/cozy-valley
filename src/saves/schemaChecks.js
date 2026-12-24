import { MAX_STACK } from '../domain/inventory.js';
import { ItemId } from '../domain/items.js';

export const isRecord = (value) =>
  typeof value === 'object' && value !== null && !Array.isArray(value);

export const isKnown = (catalog, value) => Object.values(catalog).includes(value);
export const isCount = (value) => Number.isSafeInteger(value) && value >= 0;
export const isDuration = (value) => Number.isFinite(value) && value >= 0;

const isSlot = (slot) =>
  slot === null ||
  (isRecord(slot) &&
    isKnown(ItemId, slot.itemId) &&
    isCount(slot.quantity) &&
    slot.quantity > 0 &&
    slot.quantity <= MAX_STACK);

export const isSlotList = (slots, capacity) =>
  Array.isArray(slots) && slots.length === capacity && slots.every(isSlot);
