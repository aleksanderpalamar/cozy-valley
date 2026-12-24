const ICON_SIZE = 16;

export const createElement = (tag, className, text = '') => {
  const element = document.createElement(tag);
  element.className = className;
  element.textContent = text;
  return element;
};

export const createButton = (className, onPress) => {
  const button = createElement('button', className);
  button.type = 'button';
  button.tabIndex = -1;
  button.addEventListener('pointerdown', (event) => {
    event.preventDefault();
    onPress();
  });
  return button;
};

export const createItemIcon = (icon) => {
  const element = createElement('span', 'item-icon');
  element.style.backgroundPositionX = `${-icon * ICON_SIZE}px`;
  return element;
};
