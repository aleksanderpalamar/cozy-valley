import { isTool } from '../domain/durability.js';
import { isSpoilingSoon } from '../domain/shelfLife.js';
import { waterCapacityOf } from '../domain/waterLevel.js';
import { isContainer, waterIn } from '../domain/waterContainers.js';
import { ITEM_CATALOG } from '../itemCatalog.js';
import { createDurabilityBar } from './durabilityBar.js';
import { createElement, createItemIcon } from './elements.js';
import { createWaterBar } from './waterBar.js';

const labelAmount = (slot) => {
  if (isContainer(slot.itemId)) return `${waterIn(slot)}/${waterCapacityOf(slot.itemId)}`;
  return slot.quantity > 1 ? String(slot.quantity) : null;
};

export const createSlotContent = (slot) => {
  if (!slot) return [];
  const amount = labelAmount(slot);
  return [
    createItemIcon(ITEM_CATALOG[slot.itemId].icon),
    waterCapacityOf(slot.itemId) !== null && createWaterBar(slot),
    isTool(slot.itemId) && createDurabilityBar(slot),
    isSpoilingSoon(slot) && createElement('span', 'freshness-mark', '!'),
    amount !== null && createElement('span', 'hotbar-quantity', amount),
  ].filter(Boolean);
};
