import { FailureReason, failure } from './failureReason.js';
import { eat, isBeverage, isFood } from './foods.js';
import { sipAt } from './waterActions.js';
import { isContainer } from './waterContainers.js';

export const UseKind = Object.freeze({ EAT: 'eat', DRINK: 'drink' });

export const useKindOf = (itemId) => {
  if (itemId === null) return null;
  if (isFood(itemId)) return isBeverage(itemId) ? UseKind.DRINK : UseKind.EAT;
  return isContainer(itemId) ? UseKind.DRINK : null;
};

export const consumeAt = (state, index) => {
  const itemId = state.inventory[index]?.itemId ?? null;
  const kind = useKindOf(itemId);
  if (kind === null) return failure(FailureReason.NOT_USABLE);
  return { kind, ...(isContainer(itemId) ? sipAt(state, index) : eat(state, itemId)) };
};

export const describeUse = (state, index) => {
  const kind = useKindOf(state.inventory[index]?.itemId ?? null);
  if (kind === null) return null;
  return { kind, gains: consumeAt(state, index).gains ?? null };
};
