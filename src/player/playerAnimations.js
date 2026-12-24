import { TextureKey } from '../assets.js';
import { Direction } from '../domain/direction.js';
import { Activity } from '../domain/movement.js';

const FRAMES_PER_DIRECTION = 3;
const WALK_FRAME_RATE = 8;
const ROWS = Object.freeze([Direction.DOWN, Direction.UP, Direction.LEFT, Direction.RIGHT]);

export const animationKey = (activity, facing) => `player-${activity}-${facing}`;

export const registerPlayerAnimations = (animations) => {
  ROWS.forEach((facing, row) => {
    const idle = row * FRAMES_PER_DIRECTION;
    const framesByActivity = {
      [Activity.IDLE]: [idle],
      [Activity.WALKING]: [idle + 1, idle, idle + 2, idle],
    };

    Object.entries(framesByActivity).forEach(([activity, frames]) => {
      const key = animationKey(activity, facing);
      if (animations.exists(key)) return;
      animations.create({
        key,
        frames: animations.generateFrameNumbers(TextureKey.PLAYER, { frames }),
        frameRate: WALK_FRAME_RATE,
        repeat: -1,
      });
    });
  });
};
