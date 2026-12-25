import { TextureKey } from '../assets.js';
import { Direction } from '../domain/direction.js';
import { Activity } from '../domain/movement.js';
import { Gesture } from './gestures.js';

const FRAMES_PER_DIRECTION = 4;
const IDLE_FRAMES_BEFORE_BLINK = 24;
const WALK_FRAME_RATE = 8;
const CARE_FRAME_RATE = 5;
const ROWS = Object.freeze([Direction.DOWN, Direction.UP, Direction.LEFT, Direction.RIGHT]);

const motion = (activity, frames, texture = TextureKey.PLAYER, frameRate = WALK_FRAME_RATE) => ({
  activity,
  frames,
  texture,
  frameRate,
});

export const animationKey = (activity, facing) => `player-${activity}-${facing}`;

export const registerPlayerAnimations = (animations) => {
  ROWS.forEach((facing, row) => {
    const idle = row * FRAMES_PER_DIRECTION;
    const motions = [
      motion(Activity.IDLE, [...Array(IDLE_FRAMES_BEFORE_BLINK).fill(idle), idle + 3]),
      motion(Activity.WALKING, [idle + 1, idle, idle + 2, idle]),
      motion(Gesture.EAT, [idle, idle + 1], TextureKey.CARE, CARE_FRAME_RATE),
      motion(Gesture.DRINK, [idle + 2, idle + 3], TextureKey.CARE, CARE_FRAME_RATE),
    ];

    motions.forEach(({ activity, frames, texture, frameRate }) => {
      const key = animationKey(activity, facing);
      if (animations.exists(key)) return;
      animations.create({
        key,
        frames: animations.generateFrameNumbers(texture, { frames }),
        frameRate,
        repeat: -1,
      });
    });
  });
};
