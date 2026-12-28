import { cook } from '../domain/cooking/cook.js';
import { craft } from '../domain/crafting.js';
import { describeCooked } from '../cooking/kitchenPage.js';
import { ITEM_CATALOG } from '../itemCatalog.js';
import { BagAction } from './bagPages.js';

const describeCrafted = ({ product: { itemId, quantity } }) =>
  `Feito! +${quantity} ${ITEM_CATALOG[itemId].name}.`;

const MAKERS = Object.freeze({
  [BagAction.CRAFT]: Object.freeze({
    attempt: (state, { recipeId }) => craft(state, recipeId),
    describe: describeCrafted,
  }),
  [BagAction.COOK]: Object.freeze({
    attempt: (state, { dishId }) => cook(state, dishId),
    describe: describeCooked,
  }),
});

export const isMaking = ({ type }) => type in MAKERS;

export const makeFrom = (state, action) => {
  const { attempt, describe } = MAKERS[action.type];
  const result = attempt(state, action);
  return result.ok ? { ...result, text: describe(result) } : result;
};
