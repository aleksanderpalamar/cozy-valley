import { ITEM_CATALOG } from '../itemCatalog.js';
import { createElement, createItemIcon } from './elements.js';

export const describeSlot = (slot) =>
  slot ? `${ITEM_CATALOG[slot.itemId].name}: ${slot.quantity}` : 'Espaço vazio';

export const createSlotContent = (slot) => {
  if (!slot) return [];
  const icon = createItemIcon(ITEM_CATALOG[slot.itemId].icon);
  return slot.quantity > 1
    ? [icon, createElement('span', 'hotbar-quantity', String(slot.quantity))]
    : [icon];
};
