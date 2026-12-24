export const createPanelSession = ({ render, perform }) => {
  let panel = null;

  const show = (nextPanel) => {
    panel = nextPanel;
    render(panel);
  };

  const choose = (index) => {
    const option = panel?.options[index];
    if (!option) return;
    panel = { ...panel, selected: index };
    perform(option.action);
  };

  return {
    get panel() {
      return panel;
    },
    isOpen: () => panel !== null,
    open: (content) => show({ selected: 0, isError: false, ...content }),
    close() {
      if (panel) show(null);
    },
    choose,
    confirm: () => choose(panel?.selected),
    navigate(step) {
      if (!panel) return;
      const { length } = panel.options;
      show({ ...panel, selected: (panel.selected + step + length) % length });
    },
  };
};
