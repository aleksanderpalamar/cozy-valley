import { FailureReason, failure } from './failureReason.js';
import { ItemId } from './items.js';
import { selectedItemOf } from './selection.js';
import { waterIn } from './waterContainers.js';

export const WATERING_CAN_CAPACITY = 20;

const WATER_PER_PLOT = 1;

export const isWateringCan = (itemId) => itemId === ItemId.WATERING_CAN;

const withWater = (inventory, index, water) =>
  inventory.with(index, { ...inventory[index], water });

export const pourFromCan = (inventory, index) => {
  const water = waterIn(inventory[index]);
  if (water < WATER_PER_PLOT) return failure(FailureReason.CAN_EMPTY);
  return { ok: true, inventory: withWater(inventory, index, water - WATER_PER_PLOT) };
};

export const canRefill = (state) =>
  isWateringCan(selectedItemOf(state)) &&
  waterIn(state.inventory[state.selectedSlot]) < WATERING_CAN_CAPACITY;

export const refillCan = (state) => {
  if (!isWateringCan(selectedItemOf(state))) return failure(FailureReason.NOT_USABLE);
  if (!canRefill(state)) return failure(FailureReason.CAN_FULL);
  const inventory = withWater(state.inventory, state.selectedSlot, WATERING_CAN_CAPACITY);
  return { ok: true, itemId: ItemId.WATERING_CAN, state: { ...state, inventory } };
};
