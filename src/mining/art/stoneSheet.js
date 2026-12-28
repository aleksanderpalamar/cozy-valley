import { GRAVE_SHAPES } from '../../cemetery/art/graveShapes.js';
import { compose, outline } from '../../people/pixelGrid.js';
import { SCENERY_SHAPES } from './sceneryShapes.js';
import { STONE_FRAME } from './stoneShapes.js';
import { VEIN_SHAPES } from './veinShapes.js';

const OUTLINE = 'K';
const SHAPES = Object.freeze({ ...VEIN_SHAPES, ...SCENERY_SHAPES, ...GRAVE_SHAPES });
const TYPES = Object.freeze(Object.keys(SHAPES));

export const STONE_SHEET = Object.freeze({ frame: STONE_FRAME, columns: TYPES.length, count: TYPES.length });

export const isStonework = ({ type }) => type in SHAPES;

export const drawStonework = () =>
  TYPES.map((type) => ({
    type,
    name: `${type}-0`,
    grid: outline(compose(STONE_FRAME, SHAPES[type]), OUTLINE),
  }));
