import { ITEM_CATALOG } from '../itemCatalog.js';
import { createElement, createItemIcon } from './elements.js';

const createIngredient = ({ itemId, owned, required }) => {
  const { name, icon } = ITEM_CATALOG[itemId];
  const chip = createElement('span', 'ingredient');
  chip.dataset.enough = String(owned >= required);
  chip.title = `${name}: ${owned} de ${required}`;
  chip.append(
    createItemIcon(icon),
    createElement('span', 'ingredient-name', name),
    createElement('span', 'ingredient-count', `${owned}/${required}`),
  );
  return chip;
};

export const createIngredientList = (ingredients) => {
  const list = createElement('span', 'ingredients');
  list.append(...ingredients.map(createIngredient));
  return list;
};
