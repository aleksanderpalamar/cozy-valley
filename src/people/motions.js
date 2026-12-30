import { Activity } from '../domain/movement.js';
import { Gesture } from '../player/gestures.js';
import { Stroke } from '../player/strokes.js';
import { STEPS_PER_FACING, SwimPose, stepsOf } from '../sea/art/swimmerSheet.js';
import { FACINGS, HeroineSheet } from './heroineSheets.js';

const FRAMES_PER_FACING = 4;
const IDLE_FRAMES_BEFORE_BLINK = 24;
const WALK_FRAME_RATE = 8;
const CARE_FRAME_RATE = 5;
const WORK_FRAME_RATE = 12;
const SWIM_FRAME_RATE = 9;
const CRAWL_FRAME_RATE = 10;
const FLOAT_FRAME_RATE = 5;
const LEAP_FRAME_RATE = 6;
const DUCK_FRAME_RATE = 8;
const ROW_FRAME_RATE = 3;
const SWIMMER_SHEET = 'swimmer';

const FOREVER = -1;
const ONCE = 0;

const motion = (activity, sheet, frameRate, steps, repeat = FOREVER) =>
  Object.freeze({ activity, sheet, frameRate, steps: Object.freeze(steps), repeat });

const swimming = (stroke, pose, frameRate, repeat) =>
  motion(stroke, SWIMMER_SHEET, frameRate, stepsOf(pose), repeat);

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
  [Stroke.TREAD]: swimming(Stroke.TREAD, SwimPose.TREAD, FLOAT_FRAME_RATE),
  [Stroke.CRAWL]: swimming(Stroke.CRAWL, SwimPose.CRAWL, CRAWL_FRAME_RATE),
  [Stroke.HOVER]: swimming(Stroke.HOVER, SwimPose.HOVER, FLOAT_FRAME_RATE),
  [Stroke.KICK]: swimming(Stroke.KICK, SwimPose.SWIM, SWIM_FRAME_RATE),
  [Stroke.LEAP]: swimming(Stroke.LEAP, SwimPose.LEAP, LEAP_FRAME_RATE, ONCE),
  [Stroke.DUCK]: swimming(Stroke.DUCK, SwimPose.DUCK, DUCK_FRAME_RATE, ONCE),
  [Stroke.ROW]: motion(Stroke.ROW, HeroineSheet.WORK, ROW_FRAME_RATE, [1, 2]),
  [Stroke.DRIFT]: motion(Stroke.DRIFT, HeroineSheet.WORK, WALK_FRAME_RATE, [
    ...Array(IDLE_FRAMES_BEFORE_BLINK).fill(2),
    3,
  ]),
});

const framesPerFacing = (sheet) => (sheet === SWIMMER_SHEET ? STEPS_PER_FACING : FRAMES_PER_FACING);

export const framesOf = ({ sheet, steps }, facing) =>
  steps.map((step) => FACINGS.indexOf(facing) * framesPerFacing(sheet) + step);
