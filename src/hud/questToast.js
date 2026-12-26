import { createElement } from './elements.js';

export const createQuestToast = (container) => ({
  render(notice) {
    container.hidden = notice === null;
    if (notice === null) {
      container.replaceChildren();
      return;
    }
    const { heading, title, reward } = notice;
    container.replaceChildren(
      createElement('strong', 'quest-toast-heading', heading),
      createElement('span', 'quest-toast-title', title),
      ...(reward === null ? [] : [createElement('span', 'quest-toast-reward', reward)]),
    );
  },
});
