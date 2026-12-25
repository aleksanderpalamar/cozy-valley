import { FailureReason, failure } from './failureReason.js';
import { MAX_STACK, addItem, countRoom } from './inventory.js';
import { ITEM_WEIGHTS } from './itemWeights.js';
import { weighSlots } from './load.js';

const leftover = (slot, moved) =>
  slot.quantity > moved ? { ...slot, quantity: slot.quantity - moved } : null;

const replaceSlots = (slots, changes) =>
  slots.map((slot, index) => (index in changes ? changes[index] : slot));

const mergeStacks = (from, to) => {
  const moved = Math.min(from.quantity, MAX_STACK - to.quantity);
  return [leftover(from, moved), { ...to, quantity: to.quantity + moved }];
};

export const swapSlots = (slots, from, to) => {
  if (from === to || !(from in slots) || !(to in slots)) return slots;
  const isSameItem = slots[from] !== null && slots[from].itemId === slots[to]?.itemId;
  const [first, second] = isSameItem
    ? mergeStacks(slots[from], slots[to])
    : [slots[to], slots[from]];
  return replaceSlots(slots, { [from]: first, [to]: second });
};

const countBearable = (slots, itemId, capacity) =>
  Math.max(0, Math.floor((capacity - weighSlots(slots)) / ITEM_WEIGHTS[itemId]));

export const moveStack = (from, to, index, capacity = Infinity) => {
  const slot = from[index] ?? null;
  if (slot === null) return failure(FailureReason.NOT_ENOUGH_ITEMS);
  const room = countRoom(to, slot.itemId);
  if (room === 0) return failure(FailureReason.INVENTORY_FULL);
  const moved = Math.min(slot.quantity, room, countBearable(to, slot.itemId, capacity));
  if (moved === 0) return failure(FailureReason.TOO_HEAVY);
  return {
    ok: true,
    moved,
    from: replaceSlots(from, { [index]: leftover(slot, moved) }),
    to: addItem(to, slot.itemId, moved).inventory,
  };
};
