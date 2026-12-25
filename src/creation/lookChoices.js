import { LOOK_OPTIONS } from '../domain/protagonist/lookCatalog.js';
import { WARDROBE } from '../fox/wardrobe.js';
import { createElement } from '../hud/elements.js';

const createSwatch = (part, option, onPick) => {
  const { swatch, options } = WARDROBE[part];
  const { label, inks } = options[option];
  const input = createElement('input', 'swatch-input');
  Object.assign(input, { type: 'radio', name: part, value: option });
  input.addEventListener('change', () => onPick(option));
  const chip = createElement('span', 'swatch-chip', swatch === null ? label : '');
  const holder = createElement('label', 'swatch');
  if (swatch !== null) {
    input.setAttribute('aria-label', label);
    holder.title = label;
    chip.style.setProperty('--ink', inks[swatch]);
  }
  holder.append(input, chip);
  return { option, input, holder };
};

export const createLookChoices = (part, onPick) => {
  const { label, options } = WARDROBE[part];
  const chosen = createElement('span', 'swatch-name');
  const legend = createElement('legend', 'swatch-legend', `${label}: `);
  const list = createElement('div', 'swatches');
  const group = createElement('fieldset', 'swatch-group');
  const swatches = LOOK_OPTIONS[part].map((option) => createSwatch(part, option, onPick));

  legend.append(chosen);
  list.append(...swatches.map(({ holder }) => holder));
  group.dataset.part = part;
  group.append(legend, list);
  return {
    element: group,
    render(selected) {
      chosen.textContent = options[selected].label;
      swatches.forEach(({ option, input }) => {
        input.checked = option === selected;
      });
    },
  };
};
