const WINDOW_MS = 2000;
const SLOW_MS = 26;
const PAUSE_MS = 250;
const PATIENCE = 2;

export const createFrameWatch = (onStrain) => {
  let frames = 0;
  let total = 0;
  let slowWindows = 0;
  let wasPaused = false;

  const restart = () => {
    frames = 0;
    total = 0;
  };

  const judge = () => {
    slowWindows = total / frames > SLOW_MS ? slowWindows + 1 : 0;
    restart();
    if (slowWindows < PATIENCE) return;
    slowWindows = 0;
    onStrain();
  };

  return {
    record(frameMs) {
      const isPause = frameMs > PAUSE_MS && !wasPaused;
      wasPaused = frameMs > PAUSE_MS;
      if (isPause) {
        restart();
        return;
      }
      frames += 1;
      total += frameMs;
      if (total >= WINDOW_MS) judge();
    },
  };
};
