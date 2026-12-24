import { ITEM_CATALOG } from '../itemCatalog.js';
import { createButton, createElement, createItemIcon } from './elements.js';

const HINT = 'W/S ou setas: escolher · E ou Enter: confirmar · Esc: sair';

const createPortrait = (spriteRow) => {
  const portrait = createElement('span', 'panel-portrait');
  portrait.style.setProperty('--row', String(spriteRow));
  return portrait;
};

const createOptionButton = (option, isSelected, onPress) => {
  const { label, itemId, price, owned, isAvailable = true } = option;
  const button = createButton('panel-option', onPress);
  button.setAttribute('aria-pressed', String(isSelected));
  button.dataset.available = String(isAvailable);
  if (itemId) button.append(createItemIcon(ITEM_CATALOG[itemId].icon));
  button.append(createElement('span', 'panel-label', label));
  if (owned !== undefined) button.append(createElement('span', 'panel-owned', `×${owned}`));
  if (price !== undefined) button.append(createElement('span', 'panel-price', `${price}`));
  return button;
};

const createOptionGroup = (section) => {
  const group = createElement('div', 'panel-group');
  if (section) group.append(createElement('h3', 'panel-section', section));
  return group;
};

const createOptionList = ({ options, selected }, choose) => {
  const groups = new Map();
  options.forEach((option, index) => {
    const section = option.section ?? null;
    if (!groups.has(section)) groups.set(section, createOptionGroup(section));
    groups
      .get(section)
      .append(createOptionButton(option, index === selected, () => choose(index)));
  });
  const list = createElement('div', 'panel-options');
  list.append(...groups.values());
  return list;
};

const createSpeech = ({ speaker, text, isError }) => {
  const heading = createElement('h2', 'panel-name', speaker.name);
  heading.append(createElement('small', 'panel-role', speaker.role));
  const speech = createElement('p', 'panel-text', text);
  speech.dataset.error = String(isError);
  speech.setAttribute('aria-live', 'polite');
  const body = createElement('div', 'panel-speech');
  body.append(heading, speech);
  return body;
};

export const createPanel = (container) => {
  let choose = () => {};

  return {
    onChoose(listener) {
      choose = listener;
    },
    render(panel) {
      if (!container) return;
      container.hidden = panel === null;
      if (panel === null) return;
      container.replaceChildren(
        ...(panel.speaker.spriteRow === undefined
          ? []
          : [createPortrait(panel.speaker.spriteRow)]),
        createSpeech(panel),
        createOptionList(panel, (index) => choose(index)),
        createElement('p', 'panel-hint', HINT),
      );
      if (panel.selected > 0) {
        container.querySelector('[aria-pressed="true"]')?.scrollIntoView({ block: 'nearest' });
      }
    },
  };
};
