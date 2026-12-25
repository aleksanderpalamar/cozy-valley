import { FailureReason, failure } from './failureReason.js';
import { eat, isFood } from './foods.js';
import { sipAt } from './waterActions.js';
import { isContainer } from './waterContainers.js';

export const UseKind = Object.freeze({ EAT: 'eat', DRINK: 'drink' });

export const useKindOf = (itemId) => {
  if (itemId === null) return null;
  if (isFood(itemId)) return UseKind.EAT;
  return isContainer(itemId) ? UseKind.DRINK : null;
};

export const consumeAt = (state, index) => {
  const itemId = state.inventory[index]?.itemId ?? null;
  switch (useKindOf(itemId)) {
    case UseKind.EAT:
      return { kind: UseKind.EAT, ...eat(state, itemId) };
    case UseKind.DRINK:
      return { kind: UseKind.DRINK, ...sipAt(state, index) };
    default:
      return failure(FailureReason.NOT_USABLE);
  }
};

export const describeUse = (state, index) => {
  const kind = useKindOf(state.inventory[index]?.itemId ?? null);
  if (kind === null) return null;
  return { kind, gains: consumeAt(state, index).gains ?? null };
};
