import { makeProduct } from '../crafting.js';
import { FailureReason, failure } from '../failureReason.js';
import { countItem } from '../inventory.js';
import { COOKBOOK } from './cookbook.js';
import { knowsDish, listLearned, practice } from './skill.js';

const chooseIngredient = ({ economy, inventory }, { choices, itemId, quantity }) => {
  if (choices === undefined) return { itemId, quantity };
  const priceOf = (choice) => economy.sellPrices[choice] ?? 0;
  const owned = choices.filter((choice) => countItem(inventory, choice) >= quantity);
  const [cheapest = choices[0]] = owned.toSorted((first, second) => priceOf(first) - priceOf(second));
  return { itemId: cheapest, quantity };
};

export const resolveIngredients = (state, dishId) =>
  COOKBOOK[dishId].ingredients.map((ingredient) => chooseIngredient(state, ingredient));

export const cook = (state, dishId) => {
  if (!Object.hasOwn(COOKBOOK, dishId) || !knowsDish(state, dishId)) {
    return failure(FailureReason.UNKNOWN_RECIPE);
  }
  const result = makeProduct(state, {
    ingredients: resolveIngredients(state, dishId),
    product: { itemId: dishId, quantity: COOKBOOK[dishId].servings },
  });
  if (!result.ok) return result;
  const practiced = practice(result.state);
  return { ...result, learned: listLearned(state, practiced), state: practiced };
};
