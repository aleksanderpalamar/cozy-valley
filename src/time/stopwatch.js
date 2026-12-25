const SUSPENDED_MS = 2_000;

export const createStopwatch = ({ now }) => {
  let lastLapAt = null;

  return {
    lap() {
      const current = now();
      const elapsedMs = lastLapAt === null ? 0 : current - lastLapAt;
      lastLapAt = current;
      return elapsedMs > SUSPENDED_MS ? 0 : elapsedMs;
    },
    reset() {
      lastLapAt = null;
    },
  };
};
