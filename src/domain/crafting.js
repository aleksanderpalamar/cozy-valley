import { issueTools } from './durability.js';
import { FailureReason, failure } from './failureReason.js';
import { countItem, removeItems } from './inventory.js';
import { pickUp } from './load.js';
import { RECIPES } from './recipes.js';
import { isAlreadyOwned } from './tools.js';

export const describeIngredients = ({ inventory }, ingredients) =>
  ingredients.map(({ itemId, quantity }) => ({
    itemId,
    owned: countItem(inventory, itemId),
    required: quantity,
  }));

export const hasIngredients = (state, ingredients) =>
  describeIngredients(state, ingredients).every(({ owned, required }) => owned >= required);

export const makeProduct = (state, { ingredients, product }) => {
  if (isAlreadyOwned(state.inventory, product.itemId)) return failure(FailureReason.ALREADY_OWNED);
  if (!hasIngredients(state, ingredients)) return failure(FailureReason.MISSING_INGREDIENTS);

  const removal = removeItems(state.inventory, ingredients);
  if (!removal.ok) return removal;
  const addition = pickUp(state, [product], removal.inventory);
  if (!addition.ok) return addition;
  return { ok: true, product, state: { ...state, ...issueTools(addition.inventory, state.lastToolId) } };
};

export const craft = (state, recipeId) =>
  Object.hasOwn(RECIPES, recipeId)
    ? makeProduct(state, RECIPES[recipeId])
    : failure(FailureReason.UNKNOWN_RECIPE);

export const canMake = (state, recipeId) => craft(state, recipeId).ok;
