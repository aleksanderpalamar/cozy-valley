import { earnCoins } from '../commerce.js';
import { FailureReason, failure } from '../failureReason.js';
import { tasteFood } from '../foods.js';
import { pickUp } from '../load.js';
import { findServingIssue, priceOf } from './menu.js';

const NO_MEAL = null;

export const createDining = () => ({ order: NO_MEAL });

export const checkPurchase = (state, itemId) => {
  const issue = findServingIssue(state, itemId);
  if (issue !== null) return failure(issue);
  const price = priceOf(state, itemId);
  if (state.economy.balance < price) return failure(FailureReason.NOT_ENOUGH_COINS);
  return { ok: true, price };
};

const pay = (state, price) => ({ ...state, economy: earnCoins(state.economy, -price) });

const pack = (state, itemId) => {
  const addition = pickUp(state, [{ itemId, quantity: 1 }]);
  return addition.ok
    ? { ok: true, itemId, state: { ...state, inventory: addition.inventory } }
    : addition;
};

export const orderMeal = (state, itemId) => {
  if (state.dining.order !== NO_MEAL) return failure(FailureReason.ORDER_WAITING);
  const purchase = checkPurchase(state, itemId);
  if (!purchase.ok) return purchase;
  const taste = tasteFood(state, itemId);
  if (!taste.ok) return taste;
  const { price } = purchase;
  return { ok: true, itemId, price, state: { ...pay(state, price), dining: { order: { itemId } } } };
};

export const takeMeal = (state, itemId) => {
  const purchase = checkPurchase(state, itemId);
  if (!purchase.ok) return purchase;
  const { price } = purchase;
  const packed = pack(state, itemId);
  return packed.ok ? { ...packed, price, state: pay(packed.state, price) } : packed;
};

export const enjoyOrder = (state) => {
  const { order } = state.dining;
  if (order === NO_MEAL) return failure(FailureReason.NO_ORDER);
  const { itemId } = order;
  const { gains, state: fed } = tasteFood(state, itemId, { isServed: true });
  return { ok: true, itemId, gains, state: { ...fed, dining: createDining() } };
};
