import { createCanvas } from '../people/peopleCanvas.js';
import { createButton, createElement } from './elements.js';
import { createIngredientList } from './ingredients.js';

const createPainting = ({ label, width, height, paint }) => {
  const figure = createElement('figure', 'editor-picture');
  const { canvas, context } = createCanvas('editor-canvas', { width, height });
  canvas.setAttribute('role', 'img');
  canvas.setAttribute('aria-label', label);
  if (context !== null) {
    context.imageSmoothingEnabled = false;
    paint(context);
  }
  figure.append(canvas, createElement('figcaption', '', label));
  return figure;
};

const createPictures = (pictures) => {
  const row = createElement('div', 'editor-pictures');
  row.append(...pictures.map(createPainting));
  return row;
};

const createList = (lines) => {
  const list = createElement('ul', 'editor-lines');
  list.append(...lines.map((line) => createElement('li', '', line)));
  return list;
};

const createCost = ({ ingredients, coins }) => {
  const cost = createElement('div', 'editor-cost');
  cost.append(createIngredientList(ingredients));
  if (coins > 0) cost.append(createElement('span', 'panel-price', `${coins}`));
  return cost;
};

const createNotice = ({ mark, text }) => {
  const notice = createElement('p', 'editor-text', mark === null ? text : `${mark} ${text}`);
  notice.dataset.mark = mark ?? '';
  notice.setAttribute('aria-live', 'polite');
  return notice;
};

const createActions = (buttons, perform) => {
  const row = createElement('div', 'editor-actions');
  row.append(
    ...buttons.map(({ action, label, key, isReady }) => {
      const button = createButton('editor-action', () => perform(action));
      button.dataset.action = action;
      button.dataset.ready = String(isReady);
      button.append(label, createElement('span', 'key-hint', ` (${key})`));
      return button;
    }),
  );
  return row;
};

export const createEditor = (container) => {
  const page = container.ownerDocument;
  let perform = () => {};

  return {
    get isOpen() {
      return !container.hidden;
    },
    onAction(listener) {
      perform = listener;
    },
    render(view) {
      container.hidden = view === null;
      page.body.dataset.editing = view === null ? 'none' : view.mode;
      if (view === null) {
        container.replaceChildren();
        return;
      }
      const { title, notice, cost, pictures, lines, buttons, hint } = view;
      const { scrollTop } = container;
      container.replaceChildren(
        createElement('h2', 'editor-title', title),
        createNotice(notice),
        ...(pictures.length > 0 ? [createPictures(pictures)] : []),
        ...(lines.length > 0 ? [createList(lines)] : []),
        ...(cost === null ? [] : [createCost(cost)]),
        createActions(buttons, (action) => perform(action)),
        createElement('p', 'editor-hint key-hint', hint),
      );
      container.scrollTop = scrollTop;
      page.body.style.setProperty('--editor-height', `${container.offsetHeight}px`);
    },
  };
};
