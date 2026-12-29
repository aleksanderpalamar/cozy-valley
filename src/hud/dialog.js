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

export const createDialog = (element, { onOpen = () => {} } = {}) => {
  element.addEventListener('keydown', (event) => event.stopPropagation());

  const present = ({ title, text }, createChoices) =>
    new Promise((resolve) => {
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
          resolve(answer);
        },
        { once: true },
      );
      onOpen();
      element.showModal();
    });

  return {
    get isOpen() {
      return element.open;
    },
    ask: (content) => present(content, (choose) => [createOptionList(content.options, choose)]),
    askLook: (content) => present(content, (choose) => [createLookEditor(content, choose)]),
    askSound: (content) => present(content, (choose) => [createSoundPanel(content, choose)]),
    askSupport(content) {
      const answer = present(content, (choose) => [createSupportPanel(content, choose)]);
      element.scrollTop = 0;
      return answer;
    },
    askSlot: (content) =>
      present(content, (choose) => [
        createSlotList(content.slots, choose),
        createOptionList(content.options, (choice) => choose({ choice, slotId: null })),
      ]),
  };
};
