import { OUTLINE_INK } from '../../library/art/inks.js';
import { compose, outline } from '../../people/pixelGrid.js';
import { LIGHTHOUSE_FRAME } from './canvasSize.js';
import { LENS_SHAPES } from './lensShapes.js';
import { MACHINE_SHAPES } from './machineShapes.js';
import { ROOM_SHAPES } from './roomShapes.js';
import { STAIR_SHAPES } from './stairShapes.js';

const SHAPES = Object.freeze({ ...STAIR_SHAPES, ...MACHINE_SHAPES, ...LENS_SHAPES, ...ROOM_SHAPES });
const STATES = Object.freeze({
  'spiral-stairs': 2,
  'loose-steps': 2,
  'gear-works': 5,
  'oil-tank': 2,
  'great-lens': 4,
  'gallery-glass': 3,
});
const SEAMLESS = Object.freeze(['gallery-glass', 'dark-lantern']);
const COLUMNS = 7;

const DRAWINGS = Object.freeze(
  Object.keys(SHAPES).flatMap((type) =>
    Array.from({ length: STATES[type] ?? 1 }, (_, state) => Object.freeze({ type, state })),
  ),
);

export const LIGHTHOUSE_SHEET = Object.freeze({
  frame: LIGHTHOUSE_FRAME,
  columns: COLUMNS,
  count: Math.ceil(DRAWINGS.length / COLUMNS) * COLUMNS,
});

export const isLighthouseProp = ({ type }) => type in SHAPES;

export const drawLighthouse = () =>
  DRAWINGS.map(({ type, state }) => {
    const grid = compose(LIGHTHOUSE_FRAME, SHAPES[type](state));
    const isSeamless = SEAMLESS.includes(type);
    return { type, name: `${type}-${state}`, grid: isSeamless ? grid : outline(grid, OUTLINE_INK) };
  });
