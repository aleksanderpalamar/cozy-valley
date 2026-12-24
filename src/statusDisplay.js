export const createStatusDisplay = (element) => ({
  show(message) {
    if (!element) return;
    element.textContent = message;
    element.hidden = false;
  },
  hide() {
    if (element) element.hidden = true;
  },
});
