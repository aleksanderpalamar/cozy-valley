import { isTool } from '../domain/durability.js';
import { CONTAINERS, isContainer, waterIn } from '../domain/waterContainers.js';
import { ITEM_CATALOG } from '../itemCatalog.js';
import { createDurabilityBar } from './durabilityBar.js';
import { createElement, createItemIcon } from './elements.js';

const labelAmount = (slot) => {
  if (isContainer(slot.itemId)) return `${waterIn(slot)}/${CONTAINERS[slot.itemId].capacity}`;
  return slot.quantity > 1 ? String(slot.quantity) : null;
};

export const createSlotContent = (slot) => {
  if (!slot) return [];
  const icon = createItemIcon(ITEM_CATALOG[slot.itemId].icon);
  if (isTool(slot.itemId)) return [icon, createDurabilityBar(slot)];
  const amount = labelAmount(slot);
  return amount === null ? [icon] : [icon, createElement('span', 'hotbar-quantity', amount)];
};
