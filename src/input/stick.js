import { NO_INTENT } from '../domain/movement.js';

export const STICK_RADIUS = 44;

const DEAD_ZONE = 12;
const SECTOR_EDGE = Math.sin(Math.PI / 8);
const CENTER = Object.freeze({ x: 0, y: 0 });
const AT_REST = Object.freeze({ intent: NO_INTENT, knob: CENTER });

export const resolveStick = ({ x, y }) => {
  const length = Math.hypot(x, y);
  if (length < DEAD_ZONE) return { intent: NO_INTENT, knob: { x, y } };
  const reach = Math.min(1, STICK_RADIUS / length);
  const horizontal = x / length;
  const vertical = y / length;
  return {
    intent: {
      up: vertical < -SECTOR_EDGE,
      down: vertical > SECTOR_EDGE,
      left: horizontal < -SECTOR_EDGE,
      right: horizontal > SECTOR_EDGE,
    },
    knob: { x: x * reach, y: y * reach },
  };
};

export const createStickTracker = () => {
  let holder = null;
  let position = AT_REST;

  const reset = () => {
    holder = null;
    position = AT_REST;
  };

  return {
    get intent() {
      return position.intent;
    },
    get knob() {
      return position.knob;
    },
    press(pointerId, offset) {
      if (holder !== null) return false;
      holder = pointerId;
      position = resolveStick(offset);
      return true;
    },
    move(pointerId, offset) {
      if (pointerId === holder) position = resolveStick(offset);
    },
    release(pointerId) {
      if (pointerId === holder) reset();
    },
    reset,
  };
};
