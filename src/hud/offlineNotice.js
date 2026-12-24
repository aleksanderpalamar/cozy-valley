import {
  OFFLINE_TEXTS,
  UPDATE_HINT,
  UPDATE_LABEL,
  UPDATE_STATUSES,
} from '../offline/offlineMessages.js';
import { createElement } from './elements.js';

const NEWS_MS = 8_000;

export const createOfflineNotice = (element, { onUpdate }) => {
  let newsTimer = null;

  const createUpdateButton = () => {
    const button = createElement('button', 'offline-update', UPDATE_LABEL);
    button.type = 'button';
    button.addEventListener('click', onUpdate);
    return button;
  };

  return {
    render(status) {
      clearTimeout(newsTimer);
      element.replaceChildren(createElement('span', 'offline-text', OFFLINE_TEXTS[status]));
      if (UPDATE_STATUSES.includes(status)) {
        element.append(createElement('span', 'offline-hint', UPDATE_HINT), createUpdateButton());
      }
      element.dataset.status = status;
      element.dataset.news = 'true';
      element.hidden = false;
      newsTimer = setTimeout(() => {
        element.dataset.news = 'false';
      }, NEWS_MS);
    },
  };
};
