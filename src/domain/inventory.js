import { createTool, isTool } from './durability.js';
import { FailureReason, failure } from './failureReason.js';
import { isDivingGear } from './sea/gearItems.js';
import { ageOf, blendAges, withAge } from './shelfLife.js';
import { isContainer } from './waterContainers.js';

export const MAX_STACK = 99;

export const isStackable = (itemId) => !isContainer(itemId) && !isTool(itemId) && !isDivingGear(itemId);

export const stackLimitOf = (itemId) => (isStackable(itemId) ? MAX_STACK : 1);

const isValidQuantity = (quantity) => Number.isInteger(quantity) && quantity > 0;

const toSlot = (itemId, quantity, age = 0) => {
  if (quantity <= 0) return null;
  return isTool(itemId) ? createTool(itemId) : withAge({ itemId, quantity }, age);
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

const pileUp = (slot, { itemId, quantity, age }) =>
  slot === null
    ? toSlot(itemId, quantity, age)
    : toSlot(itemId, slot.quantity + quantity, blendAges(slot, { quantity, age }));

const fillSlots = (inventory, { itemId, quantity, age }, accepts) => {
  let remaining = quantity;
  const slots = inventory.map((slot) => {
    const added = accepts(slot) ? Math.min(remaining, roomFor(slot, itemId)) : 0;
    remaining -= added;
    return added > 0 ? pileUp(slot, { itemId, quantity: added, age }) : slot;
  });
  return { slots, remaining };
};

export const addItem = (inventory, itemId, quantity, age = 0) => {
  if (!isValidQuantity(quantity)) return failure(FailureReason.INVALID_QUANTITY);

  const stacked = fillSlots(inventory, { itemId, quantity, age }, (slot) => slot !== null);
  const placed = fillSlots(
    stacked.slots,
    { itemId, quantity: stacked.remaining, age },
    (slot) => slot === null,
  );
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

const takeFrom = (slot, quantity) =>
  toSlot(slot.itemId, slot.quantity - quantity, ageOf(slot));

export const removeAt = (inventory, index, quantity) =>
  (inventory[index]?.quantity ?? 0) < quantity
    ? failure(FailureReason.NOT_ENOUGH_ITEMS)
    : { ok: true, inventory: inventory.with(index, takeFrom(inventory[index], quantity)) };

const oldestFirst = (inventory, itemId) =>
  [...inventory.keys()]
    .filter((index) => inventory[index]?.itemId === itemId)
    .sort((first, second) => ageOf(inventory[second]) - ageOf(inventory[first]));

export const removeItem = (inventory, itemId, quantity) => {
  if (!isValidQuantity(quantity)) return failure(FailureReason.INVALID_QUANTITY);
  if (countItem(inventory, itemId) < quantity) return failure(FailureReason.NOT_ENOUGH_ITEMS);

  const slots = [...inventory];
  let remaining = quantity;
  oldestFirst(inventory, itemId).forEach((index) => {
    const removed = Math.min(remaining, slots[index].quantity);
    remaining -= removed;
    if (removed > 0) slots[index] = takeFrom(slots[index], removed);
  });
  return { ok: true, inventory: slots };
};
