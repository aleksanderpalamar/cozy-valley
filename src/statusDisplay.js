export const createStatusDisplay = (element) => ({
  show(message) {
    if (element) element.textContent = message;
  },
});
