export const createGameStore = (initialState) => {
  const listeners = new Set();
  let state = initialState;

  return {
    get state() {
      return state;
    },
    update(changes) {
      const previous = state;
      state = { ...state, ...changes };
      listeners.forEach((listener) => listener(state, previous));
    },
    subscribe(listener) {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },
  };
};
