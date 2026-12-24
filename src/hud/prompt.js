import { createElement } from './elements.js';
import { onPress } from './press.js';

const KEY_LABEL = 'E · ';

export const createPrompt = (container) => {
  let current = null;
  let press = () => {};
  onPress(container, () => press());

  return {
    render(prompt) {
      press = prompt?.onPress ?? press;
      const text = prompt?.text ?? null;
      if (text === current) return;
      current = text;
      container.hidden = text === null;
      if (text === null) return;
      container.replaceChildren(
        createElement('span', 'key-hint', KEY_LABEL),
        text,
        createElement('span', 'key-hint', prompt.hint && ` ${prompt.hint}`),
      );
    },
  };
};
