export const createLightSwitch = ({ readWanted, turnOn, onOriginal, onFailure }) => {
  let level = null;
  let current = null;

  const stop = () => {
    current?.destroy();
    current = null;
    level = null;
  };

  const start = (wanted) => {
    try {
      current = turnOn(wanted);
      level = wanted;
    } catch {
      onFailure();
      onOriginal();
    }
  };

  return {
    get current() {
      return current;
    },
    stop,
    follow() {
      const wanted = readWanted();
      if (wanted === level) return;
      stop();
      if (wanted === null) onOriginal();
      else start(wanted);
    },
  };
};
