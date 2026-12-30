import { Direction } from '../../domain/direction.js';
import { Headwear, Neckwear } from '../../domain/protagonist/lookCatalog.js';
import { createHeroine } from '../../people/heroine.js';
import { FACINGS } from '../../people/heroineSheets.js';
import { mirror } from '../../people/pixelGrid.js';
import { DUCK_STEPS, duckDive } from './swimmer/duckDive.js';
import { crawlAlong, swimAlong } from './swimmer/lengthStrokes.js';
import { STROKE_STEPS, crawlAcross, swimAcross } from './swimmer/sideStrokes.js';
import { SWIM_FRAME } from './swimmer/swimFrame.js';
import { createKit } from './swimmer/swimKit.js';
import { FLOAT_STEPS, LEAP_STEPS, hover, leap, tread } from './swimmer/uprightPoses.js';

export { SWIM_FRAME };

export const SwimPose = Object.freeze({
  SWIM: 'swim',
  HOVER: 'hover',
  CRAWL: 'crawl',
  TREAD: 'tread',
  LEAP: 'leap',
  DUCK: 'duck',
});

const isAcross = (facing) => facing === Direction.RIGHT;

const POSES = Object.freeze([
  {
    pose: SwimPose.SWIM,
    steps: STROKE_STEPS,
    draw: (person, kit, facing, step) =>
      isAcross(facing) ? swimAcross(person, kit, step) : swimAlong(person, kit, facing, step),
  },
  { pose: SwimPose.HOVER, steps: FLOAT_STEPS, draw: hover },
  {
    pose: SwimPose.CRAWL,
    steps: STROKE_STEPS,
    draw: (person, kit, facing, step) =>
      isAcross(facing) ? crawlAcross(person, kit, step) : crawlAlong(person, kit, facing, step),
  },
  { pose: SwimPose.TREAD, steps: FLOAT_STEPS, draw: tread },
  { pose: SwimPose.LEAP, steps: LEAP_STEPS, draw: leap },
  { pose: SwimPose.DUCK, steps: DUCK_STEPS, draw: (person, kit, _facing, step) => duckDive(person, kit, step) },
]);

export const STEPS_PER_FACING = POSES.reduce((total, { steps }) => total + steps, 0);

export const SWIMMER_SHEET = Object.freeze({
  frame: SWIM_FRAME,
  columns: STEPS_PER_FACING,
  count: STEPS_PER_FACING * FACINGS.length,
});

export const stepsOf = (wanted) => {
  const index = POSES.findIndex(({ pose }) => pose === wanted);
  const start = POSES.slice(0, index).reduce((total, { steps }) => total + steps, 0);
  return Array.from({ length: POSES[index].steps }, (_, step) => start + step);
};

const drawFacing = (person, kit, facing) =>
  POSES.flatMap(({ steps, draw }) => Array.from({ length: steps }, (_, step) => draw(person, kit, facing, step)));

const BARE = Object.freeze({ headwear: Headwear.NONE, neckwear: Neckwear.NONE });

export const drawSwimmer = ({ physique, look }, gear) => {
  const person = createHeroine({ physique, look: { ...look, ...BARE } });
  const kit = createKit(physique, gear);
  const across = drawFacing(person, kit, Direction.RIGHT);
  const drawings = {
    [Direction.DOWN]: () => drawFacing(person, kit, Direction.DOWN),
    [Direction.UP]: () => drawFacing(person, kit, Direction.UP),
    [Direction.LEFT]: () => across.map(mirror),
    [Direction.RIGHT]: () => across,
  };
  return FACINGS.flatMap((facing) => drawings[facing]());
};
