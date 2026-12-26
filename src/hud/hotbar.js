import { HOTBAR_SIZE } from '../domain/gameState.js';
import { ITEM_CATALOG } from '../itemCatalog.js';
import { createInstantButton, createElement } from './elements.js';
import { createSlotContent } from './slotContent.js';
import { describeSlot } from './slotText.js';

export const SLOT_LABELS = Object.freeze(['1', '2', '3', '4', '5', '6', '7', '8', '9', '0', '-', '=']);

const createSlotButton = (slot, index, isSelected, select) => {
  const button = createInstantButton('hotbar-slot', () => select(index));
  button.title = describeSlot(slot);
  button.setAttribute('aria-label', describeSlot(slot));
  button.setAttribute('aria-pressed', String(isSelected));
  button.append(createElement('span', 'hotbar-key', SLOT_LABELS[index]), ...createSlotContent(slot));
  return button;
};

export const createHotbar = (container) => {
  let select = () => {};
  let shown = [];

  return {
    onSelect(listener) {
      select = listener;
    },
    render(inventory, selectedSlot) {
      if (!container) return;
      const selected = inventory[selectedSlot];
      const caption = selected ? ITEM_CATALOG[selected.itemId].name : '';
      const buttons = inventory.slice(0, HOTBAR_SIZE).map((slot, index) =>
        createSlotButton(slot, index, index === selectedSlot, (chosen) => select(chosen)),
      );
      shown.forEach((element) => element.remove());
      shown = [createElement('span', 'hotbar-caption', caption), ...buttons];
      container.append(...shown);
      container.hidden = false;
    },
  };
};
