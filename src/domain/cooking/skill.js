import { COOKBOOK } from './cookbook.js';

const DISHES_FOR_LEVEL = Object.freeze([0, 3, 8, 15]);

export const createCooking = () => ({ dishes: 0 });

export const cookingLevelOf = ({ cooking }) =>
  DISHES_FOR_LEVEL.findLastIndex((needed) => cooking.dishes >= needed) + 1;

export const dishesUntil = ({ cooking }, level) =>
  Math.max(0, DISHES_FOR_LEVEL[level - 1] - cooking.dishes);

export const nextLevelOf = (state) => {
  const next = cookingLevelOf(state) + 1;
  return next > DISHES_FOR_LEVEL.length ? null : next;
};

export const knowsDish = (state, dishId) => COOKBOOK[dishId].level <= cookingLevelOf(state);

export const practice = (state) => ({
  ...state,
  cooking: { ...state.cooking, dishes: state.cooking.dishes + 1 },
});

export const listLearned = (before, after) =>
  Object.keys(COOKBOOK).filter((dishId) => knowsDish(after, dishId) && !knowsDish(before, dishId));
