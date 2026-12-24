import { ITEM_CATALOG } from '../itemCatalog.js';
import { createButton, createElement, createItemIcon } from './elements.js';

const SLOT_LABELS = Object.freeze(['1', '2', '3', '4', '5', '6', '7', '8', '9', '0', '-', '=']);

const describeSlot = (slot) =>
  slot ? `${ITEM_CATALOG[slot.itemId].name}: ${slot.quantity}` : 'Espaço vazio';

const createSlotButton = (slot, index, isSelected, select) => {
  const button = createButton('hotbar-slot', () => select(index));
  button.title = describeSlot(slot);
  button.setAttribute('aria-label', describeSlot(slot));
  button.setAttribute('aria-pressed', String(isSelected));
  button.append(createElement('span', 'hotbar-key', SLOT_LABELS[index]));
  if (slot) button.append(createItemIcon(ITEM_CATALOG[slot.itemId].icon));
  if (slot?.quantity > 1) {
    button.append(createElement('span', 'hotbar-quantity', String(slot.quantity)));
  }
  return button;
};

export const createHotbar = (container) => {
  let select = () => {};

  return {
    onSelect(listener) {
      select = listener;
    },
    render(inventory, selectedSlot) {
      if (!container) return;
      const selected = inventory[selectedSlot];
      const caption = selected ? ITEM_CATALOG[selected.itemId].name : '';
      const buttons = inventory.map((slot, index) =>
        createSlotButton(slot, index, index === selectedSlot, (chosen) => select(chosen)),
      );
      container.replaceChildren(createElement('span', 'hotbar-caption', caption), ...buttons);
      container.hidden = false;
    },
  };
};
