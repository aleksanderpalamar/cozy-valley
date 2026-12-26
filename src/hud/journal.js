import { JournalPage, SECTION_NAMES } from '../journal/journalPages.js';
import { createButton, createElement } from './elements.js';
import { createJournalBlock } from './journalBlocks.js';
import { createJournalFilters } from './journalFilters.js';
import { createJournalForm } from './journalForm.js';
import { createOptionList } from './optionList.js';
import { onTap } from './press.js';

const HINTS = Object.freeze({
  [JournalPage.LIST]: 'W/S: escolher · E: abrir · Q: outra parte · J ou Esc: fechar',
  [JournalPage.PUZZLE]: 'W/S: escolher · A/D: trocar · E: confirmar · J ou Esc: fechar',
  [JournalPage.EDIT]: 'Tab: próximo campo · Esc: sair do campo e, de novo, salvar e fechar',
  default: 'W/S: escolher · E: confirmar · J ou Esc: fechar',
});

const placeOf = ({ page, section, title }) => `${page} ${section} ${title}`;

const createTabs = ({ section }, onSection) => {
  const tabs = createElement('div', 'journal-tabs');
  tabs.append(
    ...Object.entries(SECTION_NAMES).map(([id, name]) => {
      const tab = createButton('journal-tab', () => onSection(id));
      tab.textContent = name;
      tab.setAttribute('aria-pressed', String(id === section));
      return tab;
    }),
  );
  return tabs;
};

const createHeader = ({ title }, onClose) => {
  const header = createElement('header', 'journal-header');
  const close = createButton('journal-tool', onClose);
  close.textContent = '×';
  close.setAttribute('aria-label', 'Fechar');
  header.append(createElement('h2', '', title), close);
  return header;
};

const createMessage = ({ message, isError }) => {
  const element = createElement('p', 'journal-message', message ?? '');
  element.dataset.error = String(isError);
  element.setAttribute('role', 'status');
  element.hidden = message === null;
  return element;
};

export const createJournal = (container, button) => {
  let handlers = null;
  let place = null;
  let filters = null;
  const sheet = createElement('div', 'journal-sheet');

  const fillFilters = (view, isSamePlace) => {
    if (isSamePlace && filters !== null) return;
    filters = view.filters && createJournalFilters(view.filters, handlers.onFilter);
    sheet.replaceChildren(...(filters ? [filters] : []));
  };

  const createContent = (view) => {
    const content = createElement('div', 'journal-content');
    if (view.text) content.append(createElement('p', 'journal-introduction', view.text));
    content.append(...view.blocks.map(createJournalBlock));
    if (view.form) content.append(createJournalForm(view.form, handlers));
    if (view.options.length > 0) content.append(createOptionList(view, handlers.onChoose));
    return content;
  };

  const focusForm = (view, isSamePlace) => {
    const isTouch = container.ownerDocument.body.dataset.controls === 'touch';
    if (view.form && !isSamePlace && !isTouch) sheet.querySelector('.journal-form input')?.focus();
  };

  const clear = () => {
    place = null;
    filters = null;
    sheet.replaceChildren();
    container.replaceChildren();
  };

  const showSheet = (view, isSamePlace) => {
    const scroll = isSamePlace ? sheet.scrollTop : 0;
    fillFilters(view, isSamePlace);
    sheet.querySelector('.journal-content')?.remove();
    sheet.append(createContent(view));
    sheet.scrollTop = scroll;
    if (view.selected > 0) {
      sheet.querySelector('.panel-options [aria-pressed="true"]')?.scrollIntoView({ block: 'nearest' });
    }
  };

  const frame = createElement('div', 'journal-frame');

  onTap(button, () => handlers?.onToggle());

  return {
    get isOpen() {
      return !container.hidden;
    },
    bind(nextHandlers) {
      handlers = nextHandlers;
      button.hidden = false;
    },
    render(view) {
      container.hidden = view === null;
      if (view === null) {
        clear();
        return;
      }
      const isSamePlace = place === placeOf(view);
      place = placeOf(view);
      frame.replaceChildren(
        createHeader(view, handlers.onClose),
        createTabs(view, handlers.onSection),
        createMessage(view),
      );
      container.setAttribute('aria-label', `Diário de descobertas: ${view.title}`);
      if (!sheet.isConnected) {
        container.replaceChildren(frame, sheet, createElement('p', 'panel-hint'));
      }
      container.querySelector('.panel-hint').textContent = HINTS[view.page] ?? HINTS.default;
      showSheet(view, isSamePlace);
      focusForm(view, isSamePlace);
    },
  };
};
