import { BlockKind } from '../journal/journalPages.js';
import { createElement } from './elements.js';
import { createSketches } from './sketches.js';

const createReferences = (refs) => {
  const list = createElement('ul', 'journal-references');
  list.append(
    ...refs.map(({ label, sketches }) => {
      const item = createElement('li', 'journal-reference');
      if (sketches.length > 0) item.append(createSketches(sketches));
      item.append(createElement('span', '', label));
      return item;
    }),
  );
  return list;
};

const createCard = ({ badge, title, text, sketches, isStack, refs = [], footnote }) => {
  const card = createElement('article', 'journal-block');
  card.append(createElement('span', 'journal-badge', badge), createElement('h3', '', title));
  if (sketches.length > 0) card.append(createSketches(sketches, { isStack, isNamed: true }));
  if (text) card.append(createElement('p', 'journal-text', text));
  if (refs.length > 0) card.append(createReferences(refs));
  card.append(createElement('p', 'journal-footnote', footnote));
  return card;
};

const createPlain = ({ title, text }) => {
  const block = createElement('div', 'journal-block');
  if (title) block.append(createElement('h3', '', title));
  block.append(createElement('p', 'journal-text', text));
  return block;
};

export const createJournalBlock = (block) => {
  const element = block.kind === BlockKind.CARD ? createCard(block) : createPlain(block);
  element.dataset.kind = block.kind;
  if (block.kind === BlockKind.ANSWER) element.setAttribute('aria-live', 'polite');
  return element;
};
