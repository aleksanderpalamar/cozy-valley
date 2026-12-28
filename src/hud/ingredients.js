import { isTool } from '../domain/durability.js';
import { ITEM_CATALOG } from '../itemCatalog.js';
import { createElement, createItemIcon } from './elements.js';

const describeCount = ({ itemId, owned, required }) => {
  if (!isTool(itemId)) return `${owned}/${required}`;
  return owned >= required ? '✓' : 'falta';
};

const createIngredient = (ingredient) => {
  const { itemId, owned, required } = ingredient;
  const { icon } = ITEM_CATALOG[itemId];
  const name = ingredient.name ?? ITEM_CATALOG[itemId].name;
  const chip = createElement('span', 'ingredient');
  chip.dataset.enough = String(owned >= required);
  chip.title = `${name}: ${owned} de ${required}`;
  chip.append(
    createItemIcon(icon),
    createElement('span', 'ingredient-name', name),
    createElement('span', 'ingredient-count', describeCount(ingredient)),
  );
  return chip;
};

export const createIngredientList = (ingredients) => {
  const list = createElement('span', 'ingredients');
  list.append(...ingredients.map(createIngredient));
  return list;
};
