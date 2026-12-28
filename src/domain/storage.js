import { FailureReason, failure } from './failureReason.js';
import { MAX_STACK, addItem, countRoom, isStackable } from './inventory.js';
import { ITEM_WEIGHTS } from './itemWeights.js';
import { ageOf, blendAges, withAge } from './shelfLife.js';
import { weighSlots, weighStack } from './load.js';

const leftover = (slot, moved) =>
  slot.quantity > moved ? { ...slot, quantity: slot.quantity - moved } : null;

const replaceSlots = (slots, changes) =>
  slots.map((slot, index) => (index in changes ? changes[index] : slot));

const mergeStacks = (from, to) => {
  const moved = Math.min(from.quantity, MAX_STACK - to.quantity);
  const age = blendAges({ ...from, quantity: moved }, to);
  return [leftover(from, moved), withAge({ ...to, quantity: to.quantity + moved }, age)];
};

export const swapSlots = (slots, from, to) => {
  if (from === to || !(from in slots) || !(to in slots)) return slots;
  const isMergeable =
    slots[from] !== null &&
    slots[from].itemId === slots[to]?.itemId &&
    isStackable(slots[from].itemId);
  const [first, second] = isMergeable
    ? mergeStacks(slots[from], slots[to])
    : [slots[to], slots[from]];
  return replaceSlots(slots, { [from]: first, [to]: second });
};

const countBearable = (slots, itemId, capacity) =>
  Math.max(0, Math.floor((capacity - weighSlots(slots)) / ITEM_WEIGHTS[itemId]));

const moveWhole = (from, to, index, capacity) => {
  const slot = from[index];
  const place = to.indexOf(null);
  if (place < 0) return failure(FailureReason.INVENTORY_FULL);
  if (weighSlots(to) + weighStack(slot) > capacity) return failure(FailureReason.TOO_HEAVY);
  return {
    ok: true,
    moved: slot.quantity,
    from: replaceSlots(from, { [index]: null }),
    to: replaceSlots(to, { [place]: slot }),
  };
};

export const moveStack = (from, to, index, capacity = Infinity) => {
  const slot = from[index] ?? null;
  if (slot === null) return failure(FailureReason.NOT_ENOUGH_ITEMS);
  if (!isStackable(slot.itemId)) return moveWhole(from, to, index, capacity);
  const room = countRoom(to, slot.itemId);
  if (room === 0) return failure(FailureReason.INVENTORY_FULL);
  const moved = Math.min(slot.quantity, room, countBearable(to, slot.itemId, capacity));
  if (moved === 0) return failure(FailureReason.TOO_HEAVY);
  return {
    ok: true,
    moved,
    from: replaceSlots(from, { [index]: leftover(slot, moved) }),
    to: addItem(to, slot.itemId, moved, ageOf(slot)).inventory,
  };
};
