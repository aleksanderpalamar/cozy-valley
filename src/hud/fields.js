import { createElement } from './elements.js';

export const createNativeButton = (className, label, listener) => {
  const button = createElement('button', className, label);
  button.type = 'button';
  button.addEventListener('click', listener);
  return button;
};

const createOptionElement = ({ id, name }) => {
  const element = createElement('option', '', name);
  element.value = id ?? '';
  return element;
};

export const createSelect = (choices, value, onChange) => {
  const select = createElement('select', 'journal-input');
  select.append(...choices.map(createOptionElement));
  select.value = value ?? '';
  select.addEventListener('change', () => onChange(select.value === '' ? null : select.value));
  return select;
};

export const createField = (label, input) => {
  const field = createElement('label', 'journal-field');
  field.append(createElement('span', 'journal-field-name', label), input);
  return field;
};

const isLeaving = ({ key, isComposing }) => key === 'Escape' && !isComposing;

export const keepTyping = (element) =>
  element.addEventListener('keydown', (event) => {
    event.stopPropagation();
    if (isLeaving(event)) event.target.blur();
  });
