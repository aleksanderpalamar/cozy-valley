export const createMenuButton = (button, describe) => ({
  render(status) {
    const { text, hasProblem } = describe(status);
    button.textContent = text;
    button.dataset.problem = String(hasProblem);
  },
});
