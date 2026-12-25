import { Direction } from './direction.js';

export const WALK_SPEED = 80;

export const Activity = Object.freeze({
  IDLE: 'idle',
  WALKING: 'walking',
});

export const NO_INTENT = Object.freeze({ up: false, down: false, left: false, right: false });

const resolveAxis = (negative, positive) => Number(positive) - Number(negative);

const horizontalDirection = (x) => {
  if (x === 0) return null;
  return x < 0 ? Direction.LEFT : Direction.RIGHT;
};

const verticalDirection = (y) => {
  if (y === 0) return null;
  return y < 0 ? Direction.UP : Direction.DOWN;
};

const resolveFacing = (x, y, currentFacing) => {
  const horizontal = horizontalDirection(x);
  const vertical = verticalDirection(y);
  if (currentFacing === horizontal || currentFacing === vertical) return currentFacing;
  return horizontal ?? vertical ?? currentFacing;
};

export const resolveMotion = (intent, currentFacing, pace = 1) => {
  const speed = WALK_SPEED * pace;
  const x = resolveAxis(intent.left, intent.right);
  const y = resolveAxis(intent.up, intent.down);
  const length = Math.hypot(x, y);

  if (length === 0) {
    return { velocity: { x: 0, y: 0 }, facing: currentFacing, activity: Activity.IDLE };
  }

  return {
    velocity: { x: (x / length) * speed, y: (y / length) * speed },
    facing: resolveFacing(x, y, currentFacing),
    activity: Activity.WALKING,
  };
};
