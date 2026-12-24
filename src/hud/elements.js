import { onPress, onTap } from './press.js';

const ICON_SIZE = 16;

export const createElement = (tag, className, text = '') => {
  const element = document.createElement(tag);
  element.className = className;
  element.textContent = text;
  return element;
};

const createButtonWith = (bind) => (className, listener) => {
  const button = createElement('button', className);
  button.type = 'button';
  button.tabIndex = -1;
  bind(button, listener);
  return button;
};

export const createButton = createButtonWith(onTap);

export const createInstantButton = createButtonWith(onPress);

export const createItemIcon = (icon) => {
  const element = createElement('span', 'item-icon');
  element.style.backgroundPositionX = `${-icon * ICON_SIZE}px`;
  return element;
};
