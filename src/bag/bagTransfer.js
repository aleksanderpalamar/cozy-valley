import { findChest, updateChest } from '../domain/chests.js';
import { FailureReason, failure } from '../domain/failureReason.js';
import { capacityOf, describeLoad } from '../domain/load.js';
import { moveStack } from '../domain/storage.js';

export const TransferStep = Object.freeze({ NONE: 'none', STORE: 'store', TAKE: 'take' });

const CHEST_REASONS = Object.freeze({
  [FailureReason.INVENTORY_FULL]: FailureReason.CHEST_FULL,
  [FailureReason.TOO_HEAVY]: FailureReason.CHEST_TOO_HEAVY,
});

export const describeChest = (state, chestId) => {
  const { inventory: slots } = state;
  const chest = findChest(state, chestId);
  if (chest === null) return { slots, storage: [] };
  return {
    slots,
    storage: chest.slots,
    chestLoad: describeLoad(chest.slots, chest.capacity),
  };
};

const store = (state, chestId, chest, position) => {
  const result = moveStack(state.inventory, chest.slots, position, chest.capacity);
  if (!result.ok) return failure(CHEST_REASONS[result.reason] ?? result.reason);
  const inventory = result.from;
  return { ...result, state: { ...updateChest(state, chestId, result.to), inventory } };
};

const take = (state, chestId, chest, position) => {
  const result = moveStack(chest.slots, state.inventory, position, capacityOf(state));
  if (!result.ok) return result;
  const inventory = result.to;
  return { ...result, state: { ...updateChest(state, chestId, result.from), inventory } };
};

export const transferStack = (state, chestId, index) => {
  const chest = findChest(state, chestId);
  if (chest === null) return failure(FailureReason.NOT_USABLE);
  const { length } = state.inventory;
  const isStoring = index < length;
  const position = isStoring ? index : index - length;
  const slot = (isStoring ? state.inventory : chest.slots)[position];
  if (!slot) return { ok: true, step: TransferStep.NONE, state };
  const result = (isStoring ? store : take)(state, chestId, chest, position);
  if (!result.ok) return result;
  return {
    ok: true,
    step: isStoring ? TransferStep.STORE : TransferStep.TAKE,
    itemId: slot.itemId,
    moved: result.moved,
    left: slot.quantity - result.moved,
    state: result.state,
  };
};
