import { createTool, isTool } from './durability.js';
import { FailureReason, failure } from './failureReason.js';
import { isContainer } from './waterContainers.js';

export const MAX_STACK = 99;

export const isStackable = (itemId) => !isContainer(itemId) && !isTool(itemId);

export const stackLimitOf = (itemId) => (isStackable(itemId) ? MAX_STACK : 1);

const isValidQuantity = (quantity) => Number.isInteger(quantity) && quantity > 0;

const toSlot = (itemId, quantity) => {
  if (quantity <= 0) return null;
  return isTool(itemId) ? createTool(itemId) : { itemId, quantity };
};

const roomFor = (slot, itemId) => {
  const limit = stackLimitOf(itemId);
  if (slot === null) return limit;
  return slot.itemId === itemId ? limit - slot.quantity : 0;
};

export const createInventory = (capacity, items = []) =>
  Array.from({ length: capacity }, (_, index) => items[index] ?? null);

export const countItem = (inventory, itemId) =>
  inventory.reduce((total, slot) => total + (slot?.itemId === itemId ? slot.quantity : 0), 0);

export const countRoom = (inventory, itemId) =>
  inventory.reduce((total, slot) => total + roomFor(slot, itemId), 0);

const fillSlots = (inventory, itemId, quantity, accepts) => {
  let remaining = quantity;
  const slots = inventory.map((slot) => {
    const added = accepts(slot) ? Math.min(remaining, roomFor(slot, itemId)) : 0;
    remaining -= added;
    return added > 0 ? toSlot(itemId, (slot?.quantity ?? 0) + added) : slot;
  });
  return { slots, remaining };
};

export const addItem = (inventory, itemId, quantity) => {
  if (!isValidQuantity(quantity)) return failure(FailureReason.INVALID_QUANTITY);

  const stacked = fillSlots(inventory, itemId, quantity, (slot) => slot !== null);
  const placed = fillSlots(stacked.slots, itemId, stacked.remaining, (slot) => slot === null);
  if (placed.remaining > 0) return failure(FailureReason.INVENTORY_FULL);
  return { ok: true, inventory: placed.slots };
};

export const addItems = (inventory, items) =>
  items.reduce(
    (result, { itemId, quantity }) =>
      result.ok ? addItem(result.inventory, itemId, quantity) : result,
    { ok: true, inventory },
  );

export const removeItems = (inventory, items) =>
  items.reduce(
    (result, { itemId, quantity }) =>
      result.ok ? removeItem(result.inventory, itemId, quantity) : result,
    { ok: true, inventory },
  );

export const removeItem = (inventory, itemId, quantity) => {
  if (!isValidQuantity(quantity)) return failure(FailureReason.INVALID_QUANTITY);
  if (countItem(inventory, itemId) < quantity) return failure(FailureReason.NOT_ENOUGH_ITEMS);

  let remaining = quantity;
  const slots = inventory.map((slot) => {
    if (slot?.itemId !== itemId || remaining === 0) return slot;
    const removed = Math.min(remaining, slot.quantity);
    remaining -= removed;
    return toSlot(itemId, slot.quantity - removed);
  });
  return { ok: true, inventory: slots };
};
