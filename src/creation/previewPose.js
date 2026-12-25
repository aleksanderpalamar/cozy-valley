import { Direction } from '../domain/direction.js';
import { Activity } from '../domain/movement.js';
import { MOTIONS, framesOf } from '../people/motions.js';

const SECOND = 1_000;
const TURNS = Object.freeze([Direction.DOWN, Direction.RIGHT, Direction.UP, Direction.LEFT]);

export const turn = (facing, step) =>
  TURNS[(TURNS.indexOf(facing) + step + TURNS.length) % TURNS.length];

export const resolvePreviewFrame = ({ facing, isWalking }, elapsedMs) => {
  const motion = MOTIONS[isWalking ? Activity.WALKING : Activity.IDLE];
  const frames = framesOf(motion, facing);
  return frames[Math.floor((elapsedMs * motion.frameRate) / SECOND) % frames.length];
};
