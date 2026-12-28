import { ITEM_CATALOG } from '../itemCatalog.js';
import { createCover, createDishArt } from './artCanvas.js';
import { createPicture } from './boardView.js';
import { createButton, createElement, createItemIcon } from './elements.js';
import { createSketches } from './sketches.js';
import { createIngredientList } from './ingredients.js';

export const createOptionButton = (option, isSelected, onPress) => {
  const { label, itemId, price, owned, ingredients, isAvailable = true } = option;
  const icon = option.icon ?? ITEM_CATALOG[itemId]?.icon;
  const button = createButton('panel-option', onPress);
  button.setAttribute('aria-pressed', String(isSelected));
  button.dataset.available = String(isAvailable);
  if (option.bookId !== undefined) button.append(createCover(option.bookId));
  if (option.dishId !== undefined) button.append(createDishArt(option.dishId));
  if (option.picture !== undefined) button.append(createPicture(option.picture));
  if (icon !== undefined) button.append(createItemIcon(icon));
  if (option.mark !== undefined) button.append(createElement('span', 'panel-mark', option.mark));
  if (option.sketches?.length > 0) button.append(createSketches(option.sketches, option));
  button.append(createElement('span', 'panel-label', label));
  if (owned !== undefined) button.append(createElement('span', 'panel-owned', `×${owned}`));
  if (price !== undefined) button.append(createElement('span', 'panel-price', `${price}`));
  if (option.detail) button.append(createElement('span', 'panel-detail', option.detail));
  if (ingredients) button.append(createIngredientList(ingredients));
  return button;
};

const createOptionGroup = (section) => {
  const group = createElement('div', 'panel-group');
  if (section) group.append(createElement('h3', 'panel-section', section));
  return group;
};

export const createOptionList = ({ options, selected }, choose) => {
  const groups = new Map();
  options.forEach((option, index) => {
    const section = option.section ?? null;
    if (!groups.has(section)) groups.set(section, createOptionGroup(section));
    groups
      .get(section)
      .append(createOptionButton(option, index === selected, () => choose(index)));
  });
  const list = createElement('div', 'panel-options');
  list.append(...groups.values());
  return list;
};
