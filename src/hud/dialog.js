import { createElement } from './elements.js';

const createChoiceButton = ({ choice, label }, choose) => {
  const button = createElement('button', 'dialog-option', label);
  button.type = 'button';
  button.addEventListener('click', () => choose(choice));
  return button;
};

export const createDialog = (element) => {
  element.addEventListener('keydown', (event) => event.stopPropagation());

  return {
    ask: ({ title, text, options }) =>
      new Promise((resolve) => {
        let answer = null;
        const choose = (choice) => {
          answer = choice;
          element.close();
        };
        const buttons = createElement('div', 'dialog-options');
        buttons.append(...options.map((option) => createChoiceButton(option, choose)));
        element.replaceChildren(
          createElement('h2', 'dialog-title', title),
          createElement('p', 'dialog-text', text),
          buttons,
        );
        element.addEventListener('close', () => resolve(answer), { once: true });
        element.showModal();
      }),
  };
};
