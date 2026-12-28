import { createElement } from '../hud/elements.js';

const createChoice = ({ name, type }, { option, label, picture = null, ink = null }, onPick) => {
  const input = createElement('input', 'swatch-input');
  Object.assign(input, { type, name, value: option });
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

const joinNames = ([first = '', ...others]) =>
  [first, ...others.map((name) => name.toLocaleLowerCase('pt-BR'))].join(' e ');

const listPicked = (selected) => [selected].flat();

export const createChoiceGroup = (
  { name, label, choices, type = 'radio', emptyLabel = '' },
  onPick,
) => {
  const chosen = createElement('span', 'swatch-name');
  const legend = createElement('legend', 'swatch-legend', `${label}: `);
  const list = createElement('div', 'swatches');
  const group = createElement('fieldset', 'swatch-group');
  const items = choices.map((choice) => createChoice({ name, type }, choice, onPick));

  legend.append(chosen);
  list.append(...items.map(({ holder }) => holder));
  group.dataset.part = name;
  group.append(legend, list);
  return {
    element: group,
    render(selected, isOffered = () => true) {
      const picked = listPicked(selected);
      items.forEach(({ option, input, holder }) => {
        input.checked = picked.includes(option);
        holder.hidden = !input.checked && !isOffered(option);
      });
      const names = items.filter(({ input }) => input.checked).map((item) => item.label);
      chosen.textContent = joinNames(names) || emptyLabel;
    },
    show(isShown) {
      group.hidden = !isShown;
    },
  };
};
