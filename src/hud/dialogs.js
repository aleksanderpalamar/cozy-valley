export const createDialogs = (sessions) => {
  const findOpen = () => sessions.find((session) => session.isOpen());

  return {
    isOpen: () => findOpen() !== undefined,
    choose: (index) => findOpen()?.choose(index),
    confirm: () => findOpen()?.confirm(),
    navigate: (step) => findOpen()?.navigate(step),
    turn: (step) => findOpen()?.turn?.(step),
    nextPage: () => findOpen()?.nextPage?.(),
    close: () => findOpen()?.close(),
  };
};
