const FIRST_PAUSE_MS = 240;
const NEXT_PAUSE_MS = 85;

const axis = (negative, positive) => Number(positive) - Number(negative);

export const createCursorPace = () => {
  let heading = '';
  let waitMs = 0;

  return {
    advance({ left, right, up, down }, elapsedMs) {
      const step = { x: axis(left, right), y: axis(up, down) };
      if (step.x === 0 && step.y === 0) {
        heading = '';
        return null;
      }
      const next = `${step.x},${step.y}`;
      if (next !== heading) {
        waitMs = heading === '' ? FIRST_PAUSE_MS : Math.max(waitMs, NEXT_PAUSE_MS);
        heading = next;
        return step;
      }
      waitMs -= elapsedMs;
      if (waitMs > 0) return null;
      waitMs = NEXT_PAUSE_MS;
      return step;
    },
  };
};
