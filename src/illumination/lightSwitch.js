const UNSETTLED = Symbol('unsettled');
const ORIGINAL = null;

export const createLightSwitch = ({ readWanted, turnOn, onOriginal, onFailure }) => {
  let level = ORIGINAL;
  let current = null;

  const stop = () => {
    current?.destroy();
    current = null;
    level = UNSETTLED;
  };

  const showOriginal = () => {
    onOriginal();
    level = ORIGINAL;
  };

  const start = (wanted) => {
    try {
      current = turnOn(wanted);
      level = wanted;
    } catch {
      onFailure();
      showOriginal();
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
      if (wanted === ORIGINAL) showOriginal();
      else start(wanted);
    },
  };
};
