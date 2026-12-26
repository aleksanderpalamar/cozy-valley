import { Direction } from '../domain/direction.js';

const FALL = 6;
const LEAN = 4;
const SPOUT_REACH = Object.freeze({ x: 6, y: 7 });
const TILT = 38;

export const poseWateringCan = ({ x, y }, facing, fall = FALL) => {
  const isFlipped = facing === Direction.RIGHT;
  const side = isFlipped ? 1 : -1;
  const spout = { x: x + side * LEAN, y: y - fall };
  return {
    spout,
    can: { x: spout.x - side * SPOUT_REACH.x, y: spout.y - SPOUT_REACH.y },
    isFlipped,
    angle: side * TILT,
  };
};
