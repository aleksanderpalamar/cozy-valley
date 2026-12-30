import { describeOffer } from '../eating/describeMeal.js';
import { BagPage, GRID_COLUMNS } from '../bag/bagSession.js';
import { HOTBAR_SIZE } from '../domain/gameState.js';
import { weighStack } from '../domain/load.js';
import { ITEM_CATALOG } from '../itemCatalog.js';
import { describeFreshness } from '../pantry/freshnessText.js';
import { createButton, createElement } from './elements.js';
import { SLOT_LABELS } from './hotbar.js';
import { createLoadMeter } from './loadMeter.js';
import { createOptionList } from './optionList.js';
import { onTap } from './press.js';
import { bindSlotDrag } from './slotDrag.js';
import { createSlotContent } from './slotContent.js';
import { describeSlot } from './slotText.js';
import { describeWeight, formatWeight } from './weightText.js';

const TABS = Object.freeze([
  Object.freeze({ page: BagPage.ITEMS, label: 'Mochila' }),
  Object.freeze({ page: BagPage.CRAFT, label: 'Fabricar' }),
  Object.freeze({ page: BagPage.BUILD, label: 'Construir' }),
  Object.freeze({ page: BagPage.ALMANAC, label: 'Almanaque' }),
]);
const HINT =
  'Setas ou WASD: escolher · E: confirmar · C: comer ou beber · Q: trocar de página · I ou Esc: fechar · Ctrl + clique: marcar vários para soltar';
const CLOSE_LABEL = 'Fechar';

const createSlot = (slot, index, { slots, selected, held, marked }, choose) => {
  const description = describeSlot(slot, { isStored: index >= slots.length });
  const button = createButton('bag-slot', () => choose(index));
  button.title = description;
  button.setAttribute('aria-label', description);
  button.setAttribute('aria-pressed', String(index === selected));
  button.dataset.held = String(index === held);
  button.dataset.marked = String(marked.includes(index));
  if (slot && index < slots.length) button.dataset.carried = String(index);
  const label = SLOT_LABELS[index];
  if (label) button.append(createElement('span', 'hotbar-key', label));
  button.append(...createSlotContent(slot));
  if (slot) button.append(createElement('span', 'bag-weight', formatWeight(weighStack(slot))));
  return button;
};

const createGrid = (title, slots, offset, view, choose) => {
  const group = createElement('div', 'bag-group');
  const grid = createElement('div', 'bag-grid');
  grid.style.setProperty('--columns', String(GRID_COLUMNS));
  grid.append(...slots.map((slot, index) => createSlot(slot, offset + index, view, choose)));
  group.append(createElement('h3', 'panel-section', title), grid);
  return group;
};

const createGrids = (view, choose) => {
  const { slots, storage } = view;
  const grids = [
    createGrid('Barra rápida', slots.slice(0, HOTBAR_SIZE), 0, view, choose),
    createGrid('Mochila', slots.slice(HOTBAR_SIZE), HOTBAR_SIZE, view, choose),
  ];
  if (storage.length > 0) grids.push(createGrid('Baú', storage, slots.length, view, choose));
  const wrapper = createElement('div', 'bag-grids');
  wrapper.append(...grids);
  return wrapper;
};

const describeSelection = ({ slots, storage, selected }) => {
  const slot = [...(slots ?? []), ...(storage ?? [])][selected];
  if (!slot) return '';
  const freshness = describeFreshness(slot, { isStored: selected >= slots.length });
  return [ITEM_CATALOG[slot.itemId].name, describeWeight(slot), freshness].filter(Boolean).join(' · ');
};

export const createBag = (container, button) => {
  let handlers = null;
  onTap(button, () => handlers?.onToggle());
  const drag = bindSlotDrag(container, {
    onDrop: (index, options) => handlers.onDrop(index, options),
    onMark: (index) => handlers.onMark(index),
  });

  const createHeader = ({ page }) => {
    const header = createElement('div', 'bag-header');
    const tabs = TABS.map(({ page: tabPage, label }) => {
      const tab = createButton('bag-tab', () => handlers.onPage(tabPage));
      tab.textContent = label;
      tab.setAttribute('aria-pressed', String(tabPage === page));
      return tab;
    });
    const close = createButton('bag-close', () => handlers.onToggle());
    close.textContent = '×';
    close.setAttribute('aria-label', CLOSE_LABEL);
    header.append(...tabs, close);
    return header;
  };

  const createMeters = ({ load, chestLoad }) => {
    const meters = createElement('div', 'load-meters');
    meters.append(createLoadMeter('Carga', load));
    if (chestLoad) meters.append(createLoadMeter('Baú', chestLoad));
    return meters;
  };

  const createFooter = (view) => {
    const footer = createElement('div', 'bag-footer');
    const caption = createElement('p', 'bag-caption', describeSelection(view));
    if (view.seed) caption.append(createElement('span', 'bag-seed', view.seed));
    footer.append(caption);
    if (view.meal === null) return footer;
    const eat = createButton('bag-eat', () => handlers.onEat());
    eat.textContent = describeOffer(view.meal);
    footer.append(eat);
    return footer;
  };

  const createBody = (view) => {
    const choose = (index) => handlers.onChoose(index);
    return view.options ? createOptionList(view, choose) : createGrids(view, choose);
  };

  return {
    bind(nextHandlers) {
      handlers = nextHandlers;
      button.hidden = false;
    },
    render(view) {
      drag.cancel();
      container.hidden = view === null;
      if (view === null) return;
      const scroll = container.dataset.page === view.page ? container.scrollTop : 0;
      const text = createElement('p', 'panel-text', view.text);
      text.dataset.error = String(view.isError);
      text.setAttribute('aria-live', 'polite');
      container.dataset.page = view.page;
      container.replaceChildren(
        createHeader(view),
        createMeters(view),
        text,
        createBody(view),
        createFooter(view),
        createElement('p', 'panel-hint', HINT),
      );
      container.scrollTop = scroll;
      container.querySelector('.panel-options [aria-pressed="true"]')?.scrollIntoView({ block: 'nearest' });
    },
  };
};
