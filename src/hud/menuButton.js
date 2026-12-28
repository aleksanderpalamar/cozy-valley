export const createMenuButton = (button, describe) => ({
  render(status) {
    const { text, hasProblem } = describe(status);
    button.querySelector('.hud-button-label').textContent = text;
    button.dataset.problem = String(hasProblem);
  },
});
