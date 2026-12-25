import { Activity } from '../domain/movement.js';
import { Gesture } from '../player/gestures.js';
import { FACINGS, FoxSheet } from './foxSheets.js';

const FRAMES_PER_FACING = 4;
const IDLE_FRAMES_BEFORE_BLINK = 24;
const WALK_FRAME_RATE = 8;
const CARE_FRAME_RATE = 5;

const motion = (activity, sheet, frameRate, steps) =>
  Object.freeze({ activity, sheet, frameRate, steps: Object.freeze(steps) });

export const MOTIONS = Object.freeze({
  [Activity.IDLE]: motion(Activity.IDLE, FoxSheet.PLAYER, WALK_FRAME_RATE, [
    ...Array(IDLE_FRAMES_BEFORE_BLINK).fill(0),
    3,
  ]),
  [Activity.WALKING]: motion(Activity.WALKING, FoxSheet.PLAYER, WALK_FRAME_RATE, [1, 0, 2, 0]),
  [Gesture.EAT]: motion(Gesture.EAT, FoxSheet.CARE, CARE_FRAME_RATE, [0, 1]),
  [Gesture.DRINK]: motion(Gesture.DRINK, FoxSheet.CARE, CARE_FRAME_RATE, [2, 3]),
});

export const framesOf = ({ steps }, facing) =>
  steps.map((step) => FACINGS.indexOf(facing) * FRAMES_PER_FACING + step);
