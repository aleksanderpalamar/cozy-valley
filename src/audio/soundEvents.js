export const createSoundEvents = () => {
  const listeners = new Set();
  return {
    announce: (cue) => listeners.forEach((listener) => listener(cue)),
    listen(listener) {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },
  };
};
