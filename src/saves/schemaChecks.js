import { stackLimitOf } from '../domain/inventory.js';
import { ItemId } from '../domain/items.js';
import { SHELF_HOURS, isPerishable } from '../domain/shelfLife.js';
import { waterCapacityOf } from '../domain/waterLevel.js';
import { isToolRecord } from './toolsSchema.js';

export const isRecord = (value) =>
  typeof value === 'object' && value !== null && !Array.isArray(value);

export const isKnown = (catalog, value) => Object.values(catalog).includes(value);
export const isCount = (value) => Number.isSafeInteger(value) && value >= 0;
export const isInside = ({ columns, rows }, { column, row }) =>
  isCount(column) && column < columns && isCount(row) && row < rows;
export const isDuration = (value) => Number.isFinite(value) && value >= 0;

const isWater = ({ itemId, water }) => {
  if (water === undefined) return true;
  const capacity = waterCapacityOf(itemId);
  return capacity !== null && isCount(water) && water <= capacity;
};

const isAge = ({ itemId, age }) =>
  age === undefined ||
  (isPerishable(itemId) && Number.isInteger(age) && age > 0 && age < SHELF_HOURS[itemId]);

const isSlot = (slot) =>
  slot === null ||
  (isRecord(slot) &&
    isKnown(ItemId, slot.itemId) &&
    isCount(slot.quantity) &&
    slot.quantity > 0 &&
    slot.quantity <= stackLimitOf(slot.itemId) &&
    isWater(slot) &&
    isAge(slot) &&
    isToolRecord(slot));

export const isSlotList = (slots, capacity) =>
  Array.isArray(slots) && slots.length === capacity && slots.every(isSlot);
