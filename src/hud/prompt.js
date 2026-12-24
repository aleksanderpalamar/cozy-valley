const KEY_LABEL = 'E';

export const createPrompt = (container) => {
  let current = null;
  let press = () => {};
  container?.addEventListener('pointerdown', (event) => {
    event.preventDefault();
    press();
  });

  return {
    render(prompt) {
      press = prompt?.onPress ?? press;
      const text = prompt?.text ?? null;
      if (!container || text === current) return;
      current = text;
      container.hidden = text === null;
      if (text !== null) container.textContent = `${KEY_LABEL} · ${text}`;
    },
  };
};
