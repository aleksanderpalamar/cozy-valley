import { createElement } from '../hud/elements.js';

const createChoice = (name, { option, label, picture = null, ink = null }, onPick) => {
  const input = createElement('input', 'swatch-input');
  Object.assign(input, { type: 'radio', name, value: option });
  input.addEventListener('change', () => onPick(option));
  const chip = createElement('span', 'swatch-chip', ink === null ? label : '');
  const holder = createElement('label', 'swatch');
  if (picture !== null) chip.prepend(picture);
  if (ink !== null) {
    input.setAttribute('aria-label', label);
    holder.title = label;
    chip.style.setProperty('--ink', ink);
  }
  holder.append(input, chip);
  return { option, label, input, holder };
};

export const createChoiceGroup = ({ name, label, choices }, onPick) => {
  const chosen = createElement('span', 'swatch-name');
  const legend = createElement('legend', 'swatch-legend', `${label}: `);
  const list = createElement('div', 'swatches');
  const group = createElement('fieldset', 'swatch-group');
  const items = choices.map((choice) => createChoice(name, choice, onPick));

  legend.append(chosen);
  list.append(...items.map(({ holder }) => holder));
  group.dataset.part = name;
  group.append(legend, list);
  return {
    element: group,
    render(selected) {
      items.forEach(({ option, label: optionLabel, input }) => {
        input.checked = option === selected;
        if (input.checked) chosen.textContent = optionLabel;
      });
    },
  };
};
