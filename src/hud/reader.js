import { ReaderPage } from '../library/readerActions.js';
import { createButton, createElement } from './elements.js';
import { createReaderBody, createReaderMoves, hasFigure } from './readerBody.js';
import { nextTextSize } from './textSize.js';

const HINTS = Object.freeze({
  [ReaderPage.READING]: 'A/D: virar a página · W/S: escolher · E: confirmar · Q: tamanho da letra · Esc: fechar',
  default: 'W/S ou setas: escolher · E ou Enter: confirmar · Q: tamanho da letra · Esc: fechar',
});

const placeOf = ({ page, title, number }) => `${page} ${title} ${number ?? ''}`;

const createLabeledButton = (label, name, listener) => {
  const button = createButton('reader-tool', listener);
  button.textContent = label;
  button.setAttribute('aria-label', name);
  return button;
};

export const createReader = (container, textSize) => {
  let handlers = null;
  let place = null;
  let size = textSize.read();
  container.dataset.size = size;

  const resizeText = () => {
    size = nextTextSize(size);
    container.dataset.size = size;
    textSize.write(size);
  };

  const createHeading = ({ title, subtitle, number, total }) => {
    const heading = createElement('h2', 'reader-title', title);
    if (subtitle) heading.append(createElement('small', 'reader-subtitle', subtitle));
    const header = createElement('header', 'reader-header');
    header.append(heading);
    if (number !== undefined) {
      const counter = createElement('span', 'reader-counter', `${number}/${total}`);
      counter.setAttribute('aria-label', `Página ${number} de ${total}`);
      header.append(counter);
    }
    header.append(
      createLabeledButton('Aa', 'Mudar o tamanho da letra', resizeText),
      createLabeledButton('×', 'Fechar', () => handlers.onClose()),
    );
    return header;
  };

  const createScroll = (view, choose) => {
    const body = createElement('div', 'reader-body');
    body.dataset.figure = String(hasFigure(view));
    body.append(...createReaderBody(view, choose, (index) => handlers.onSpot(index)));
    return body;
  };

  const readScroll = () => container.querySelector('.reader-body')?.scrollTop ?? 0;

  return {
    get isOpen() {
      return !container.hidden;
    },
    resizeText,
    bind(nextHandlers) {
      handlers = nextHandlers;
    },
    render(view) {
      container.hidden = view === null;
      if (view === null) {
        place = null;
        container.replaceChildren();
        return;
      }
      const choose = (index) => handlers.onChoose(index);
      const scroll = place === placeOf(view) ? readScroll() : 0;
      const body = createScroll(view, choose);
      place = placeOf(view);
      container.setAttribute('aria-label', view.title);
      container.replaceChildren(
        createHeading(view),
        body,
        ...createReaderMoves(view, choose),
        createElement('p', 'panel-hint reader-hint', view.hint ?? HINTS[view.page] ?? HINTS.default),
      );
      body.scrollTop = scroll;
      if (view.selected > 0) {
        body.querySelector('[aria-pressed="true"]')?.scrollIntoView({ block: 'nearest' });
      }
    },
  };
};
