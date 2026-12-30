import { Activity } from '../domain/movement.js';
import { Gesture } from '../player/gestures.js';
import { Stroke } from '../player/strokes.js';
import { FACINGS, HeroineSheet } from './heroineSheets.js';

const FRAMES_PER_FACING = 4;
const IDLE_FRAMES_BEFORE_BLINK = 24;
const WALK_FRAME_RATE = 8;
const CARE_FRAME_RATE = 5;
const WORK_FRAME_RATE = 12;
const KICK_FRAME_RATE = 5;
const ROW_FRAME_RATE = 3;
const SWIMMER_SHEET = 'swimmer';

const motion = (activity, sheet, frameRate, steps) =>
  Object.freeze({ activity, sheet, frameRate, steps: Object.freeze(steps) });

export const MOTIONS = Object.freeze({
  [Activity.IDLE]: motion(Activity.IDLE, HeroineSheet.PLAYER, WALK_FRAME_RATE, [
    ...Array(IDLE_FRAMES_BEFORE_BLINK).fill(0),
    3,
  ]),
  [Activity.WALKING]: motion(Activity.WALKING, HeroineSheet.PLAYER, WALK_FRAME_RATE, [1, 0, 2, 0]),
  [Gesture.EAT]: motion(Gesture.EAT, HeroineSheet.CARE, CARE_FRAME_RATE, [0, 1]),
  [Gesture.WORK]: motion(Gesture.WORK, HeroineSheet.WORK, WORK_FRAME_RATE, [0, 1, 1, 1]),
  [Gesture.FISH]: motion(Gesture.FISH, HeroineSheet.WORK, WALK_FRAME_RATE, [
    ...Array(IDLE_FRAMES_BEFORE_BLINK).fill(2),
    3,
  ]),
  [Gesture.SHOW]: motion(Gesture.SHOW, HeroineSheet.WORK, WALK_FRAME_RATE, [1, 0, 0, 0]),
  [Gesture.DRINK]: motion(Gesture.DRINK, HeroineSheet.CARE, CARE_FRAME_RATE, [2, 3]),
  [Stroke.TREAD]: motion(Stroke.TREAD, SWIMMER_SHEET, WALK_FRAME_RATE, [
    ...Array(IDLE_FRAMES_BEFORE_BLINK).fill(2),
    3,
  ]),
  [Stroke.KICK]: motion(Stroke.KICK, SWIMMER_SHEET, KICK_FRAME_RATE, [0, 1]),
  [Stroke.ROW]: motion(Stroke.ROW, HeroineSheet.WORK, ROW_FRAME_RATE, [1, 2]),
  [Stroke.DRIFT]: motion(Stroke.DRIFT, HeroineSheet.WORK, WALK_FRAME_RATE, [
    ...Array(IDLE_FRAMES_BEFORE_BLINK).fill(2),
    3,
  ]),
});

export const framesOf = ({ steps }, facing) =>
  steps.map((step) => FACINGS.indexOf(facing) * FRAMES_PER_FACING + step);
