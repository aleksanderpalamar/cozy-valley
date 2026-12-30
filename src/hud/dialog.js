import { createLookEditor } from '../creation/lookEditor.js';
import { createElement } from './elements.js';
import { createSlotCard } from './slotCard.js';
import { createSoundPanel } from './soundPanel.js';
import { createSupportPanel } from './supportPanel.js';

const createChoiceButton = ({ choice, label }, choose) => {
  const button = createElement('button', 'dialog-option', label);
  button.type = 'button';
  button.addEventListener('click', () => choose(choice));
  return button;
};

const createOptionList = (options, choose) => {
  const list = createElement('div', 'dialog-options');
  list.append(...options.map((option) => createChoiceButton(option, choose)));
  return list;
};

const createSlotList = (slots, choose) => {
  const list = createElement('div', 'slots');
  list.append(...slots.map((slot) => createSlotCard(slot, choose)));
  return list;
};

const preventClosing = (event) => event.preventDefault();

export const createDialog = (element, { onOpen = () => {} } = {}) => {
  element.addEventListener('keydown', (event) => event.stopPropagation());

  let showing = null;

  const display = ({ title, text, layout = 'plain' }, createChoices) => {
    showing = new Promise((resolve) => {
      let answer = null;
      const choose = (choice) => {
        answer = choice;
        element.close();
      };
      element.replaceChildren(
        createElement('h2', 'dialog-title', title),
        createElement('p', 'dialog-text', text),
        ...createChoices(choose),
      );
      element.addEventListener(
        'close',
        () => {
          element.replaceChildren();
          showing = null;
          resolve(answer);
        },
        { once: true },
      );
      element.dataset.layout = layout;
      onOpen();
      element.showModal();
      element.scrollTop = 0;
    });
    return showing;
  };

  const present = async (content, createChoices) => {
    while (showing !== null) await showing;
    return display(content, createChoices);
  };

  const hold = async (content, notice) => {
    while (showing !== null) await showing;
    if (!notice.isNeeded) return;
    notice.isShown = true;
    const closed = display(content, () => []);
    element.addEventListener('cancel', preventClosing);
    await closed;
    element.removeEventListener('cancel', preventClosing);
    notice.isShown = false;
  };

  return {
    get isOpen() {
      return element.open;
    },
    show(content) {
      const notice = { isNeeded: true, isShown: false };
      const closed = hold(content, notice);
      return () => {
        notice.isNeeded = false;
        if (notice.isShown) element.close();
        return closed;
      };
    },
    ask: (content) => present(content, (choose) => [createOptionList(content.options, choose)]),
    askLook: (content) => present(content, (choose) => [createLookEditor(content, choose)]),
    askSound: (content) => present(content, (choose) => [createSoundPanel(content, choose)]),
    askSupport: (content) => present(content, (choose) => [createSupportPanel(content, choose)]),
    askSlot: (content) =>
      present(content, (choose) => [
        createSlotList(content.slots, choose),
        createOptionList(content.options, (choice) => choose({ choice, slotId: null })),
      ]),
  };
};
