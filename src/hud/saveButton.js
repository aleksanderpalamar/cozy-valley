import { onTap } from './press.js';

export const createSaveButton = (button, { labels, onPress }) => {
  onTap(button, onPress);

  return {
    render(status) {
      button.textContent = labels[status];
      button.dataset.status = status;
      button.hidden = false;
    },
  };
};
