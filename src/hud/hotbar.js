import { ITEM_CATALOG } from '../itemCatalog.js';

const ICON_SIZE = 16;

const createElement = (tag, className, text = '') => {
  const element = document.createElement(tag);
  element.className = className;
  element.textContent = text;
  return element;
};

const createIcon = (icon) => {
  const element = createElement('span', 'hotbar-icon');
  element.style.backgroundPositionX = `${-icon * ICON_SIZE}px`;
  return element;
};

const describeSlot = (slot) =>
  slot ? `${ITEM_CATALOG[slot.itemId].name}: ${slot.quantity}` : 'Espaço vazio';

const createSlotButton = (slot, index, isSelected, select) => {
  const button = createElement('button', 'hotbar-slot');
  button.type = 'button';
  button.tabIndex = -1;
  button.title = describeSlot(slot);
  button.setAttribute('aria-label', describeSlot(slot));
  button.setAttribute('aria-pressed', String(isSelected));
  button.addEventListener('pointerdown', (event) => {
    event.preventDefault();
    select(index);
  });
  button.append(createElement('span', 'hotbar-key', String(index + 1)));
  if (slot) button.append(createIcon(ITEM_CATALOG[slot.itemId].icon));
  if (slot?.quantity > 1) {
    button.append(createElement('span', 'hotbar-quantity', String(slot.quantity)));
  }
  return button;
};

export const createHotbar = (container, itemsUrl) => {
  let select = () => {};
  container?.style.setProperty('--items', `url("${itemsUrl}")`);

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
