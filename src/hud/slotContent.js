import { CONTAINERS, isContainer, waterIn } from '../domain/waterContainers.js';
import { ITEM_CATALOG } from '../itemCatalog.js';
import { createElement, createItemIcon } from './elements.js';

const describeAmount = (slot) =>
  isContainer(slot.itemId)
    ? `${waterIn(slot)} de ${CONTAINERS[slot.itemId].capacity} goles`
    : String(slot.quantity);

const labelAmount = (slot) => {
  if (isContainer(slot.itemId)) return `${waterIn(slot)}/${CONTAINERS[slot.itemId].capacity}`;
  return slot.quantity > 1 ? String(slot.quantity) : null;
};

export const describeSlot = (slot) =>
  slot ? `${ITEM_CATALOG[slot.itemId].name}: ${describeAmount(slot)}` : 'Espaço vazio';

export const createSlotContent = (slot) => {
  if (!slot) return [];
  const icon = createItemIcon(ITEM_CATALOG[slot.itemId].icon);
  const amount = labelAmount(slot);
  return amount === null ? [icon] : [icon, createElement('span', 'hotbar-quantity', amount)];
};
