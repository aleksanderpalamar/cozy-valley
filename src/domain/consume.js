import { needsCooking } from './cooking/rawFoods.js';
import { feelUpset, isUpsetBy } from './cooking/upset.js';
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

const STEADY_LUCK = 1;

const settleStomach = (meal, luck) =>
  meal.ok && isUpsetBy(meal.itemId, luck)
    ? { ...meal, isUpset: true, state: feelUpset(meal.state) }
    : meal;

export const consumeAt = (state, index, luck = STEADY_LUCK) => {
  const itemId = state.inventory[index]?.itemId ?? null;
  const kind = useKindOf(itemId);
  if (kind === null) return failure(FailureReason.NOT_USABLE);
  if (isContainer(itemId)) return { kind, ...sipAt(state, index) };
  return { kind, ...settleStomach(eat(state, itemId), luck) };
};

export const describeUse = (state, index) => {
  const itemId = state.inventory[index]?.itemId ?? null;
  const kind = useKindOf(itemId);
  if (kind === null) return null;
  const gains = consumeAt(state, index).gains ?? null;
  return { kind, gains, ...(needsCooking(itemId) && { isRaw: true }) };
};
