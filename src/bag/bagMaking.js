import { cook } from '../domain/cooking/cook.js';
import { craft } from '../domain/crafting.js';
import { makeFurniture } from '../domain/home/carpentry.js';
import { describeCooked } from '../cooking/kitchenPage.js';
import { ITEM_CATALOG } from '../itemCatalog.js';
import { describeWear } from '../tools/toolMessages.js';
import { BagAction } from './bagPages.js';

const describeCrafted = ({ product: { itemId, quantity } }) =>
  `Feito! +${quantity} ${ITEM_CATALOG[itemId].name}.`;

const describeFurnished = ({ product: { itemId }, wear = null }) =>
  [`Feito! ${ITEM_CATALOG[itemId].name} na mochila. Coloque em casa por esta mesma aba.`, describeWear(wear)]
    .filter((text) => text !== null)
    .join(' ');

const MAKERS = Object.freeze({
  [BagAction.CRAFT]: Object.freeze({
    attempt: (state, { recipeId }) => craft(state, recipeId),
    describe: describeCrafted,
  }),
  [BagAction.FURNISH]: Object.freeze({
    attempt: (state, { kind }) => makeFurniture(state, kind),
    describe: describeFurnished,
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
