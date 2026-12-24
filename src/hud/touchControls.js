import { ITEM_CATALOG } from '../itemCatalog.js';
import { createElement, createItemIcon } from './elements.js';
import { onPress } from './press.js';
import { createStick } from './stick.js';

const createActionButton = (container, perform) => {
  let current = null;
  onPress(container, () => {
    if (current?.action) perform(current.action);
  });

  return (next) => {
    if (JSON.stringify(next) === JSON.stringify(current)) return;
    current = next;
    container.hidden = next === null;
    if (next === null) return;
    const { label, itemId, isReady, isUrgent } = next;
    const icon = itemId ? [createItemIcon(ITEM_CATALOG[itemId].icon)] : [];
    container.dataset.ready = String(isReady);
    container.dataset.urgent = String(isUrgent);
    container.replaceChildren(...icon, createElement('span', 'touch-label', label));
  };
};

export const createTouchControls = (root) => {
  const listeners = new Map();
  const perform = (action) => listeners.get(action)?.();
  const stick = createStick(root.querySelector('#stick'));
  const renderPrimary = createActionButton(root.querySelector('#touch-primary'), perform);
  const renderSecondary = createActionButton(root.querySelector('#touch-secondary'), perform);

  return {
    listen: (action, listener) => listeners.set(action, listener),
    readIntent: stick.readIntent,
    release: stick.reset,
    showMenu(isOpen) {
      const state = isOpen ? 'open' : 'closed';
      if (root.body.dataset.menu === state) return;
      root.body.dataset.menu = state;
      if (isOpen) stick.reset();
    },
    render({ primary, secondary }) {
      renderPrimary(primary);
      renderSecondary(secondary);
    },
    clear() {
      listeners.clear();
      renderPrimary(null);
      renderSecondary(null);
    },
  };
};
