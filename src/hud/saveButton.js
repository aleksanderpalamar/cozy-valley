export const createSaveButton = (button, { labels, onPress }) => {
  button.addEventListener('pointerdown', (event) => event.preventDefault());
  button.addEventListener('click', onPress);

  return {
    render(status) {
      button.textContent = labels[status];
      button.dataset.status = status;
      button.hidden = false;
    },
  };
};
