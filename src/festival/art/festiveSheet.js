import { FestiveProp } from '../../domain/festival/festiveProps.js';
import { OUTLINE_INK } from '../../library/art/inks.js';
import { compose, outline } from '../../people/pixelGrid.js';
import { AUTUMN_SHAPES } from './autumnShapes.js';
import { FESTIVE_FRAME } from './festiveFrame.js';
import { HANGING_SHAPES } from './hangingShapes.js';
import { KEEPSAKE_SHAPES } from './keepsakeShapes.js';
import { SPRING_SHAPES } from './springShapes.js';
import { SUMMER_SHAPES } from './summerShapes.js';
import { WINTER_SHAPES } from './winterShapes.js';

export const TICKS = 2;

const SHAPES = Object.freeze({
  ...HANGING_SHAPES,
  ...SPRING_SHAPES,
  ...SUMMER_SHAPES,
  ...AUTUMN_SHAPES,
  ...WINTER_SHAPES,
  ...KEEPSAKE_SHAPES,
});

const TYPES = Object.freeze(Object.keys(SHAPES));

const ANIMATED = Object.freeze([
  'flower-garland',
  'sun-bunting',
  'harvest-bunting',
  'light-string',
  'dance-fire',
  'soup-cauldron',
  'snow-lantern',
]);

export const FESTIVE_SHEET = Object.freeze({
  frame: FESTIVE_FRAME,
  columns: TYPES.length,
  count: TYPES.length * TICKS,
});

export const isFestive = ({ type }) => type in SHAPES;

const GARLANDS = Object.freeze(
  Object.keys(HANGING_SHAPES).filter((type) => type !== FestiveProp.POLE),
);

export const isHanging = ({ type }) => GARLANDS.includes(type);

export const isAnimated = ({ type }) => ANIMATED.includes(type);

export const drawFestive = () =>
  Array.from({ length: TICKS }, (_, tick) =>
    TYPES.map((type) => ({
      type,
      name: `${type}-${tick}`,
      grid: outline(compose(FESTIVE_FRAME, SHAPES[type](isAnimated({ type }) ? tick : 0)), OUTLINE_INK),
    })),
  ).flat();
