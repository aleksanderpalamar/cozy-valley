import { createElement } from './elements.js';

const createQuestEntry = ({ title, objective, isReady }) => {
  const entry = createElement('article', 'quest');
  entry.dataset.ready = String(isReady);
  entry.append(createElement('h2', 'quest-title', title), createElement('p', 'quest-goal', objective));
  return entry;
};

export const createQuestTracker = (container) => ({
  render(quests) {
    if (!container) return;
    container.replaceChildren(...quests.map(createQuestEntry));
    container.hidden = quests.length === 0;
  },
});
