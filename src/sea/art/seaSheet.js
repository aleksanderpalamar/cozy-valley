import { Prop } from '../../domain/props.js';
import { createSketch } from '../../forest/art/sketch.js';
import { outline } from '../../people/pixelGrid.js';
import { PLANT_SHAPES } from './plantShapes.js';
import { REEF_SHAPES } from './reefShapes.js';
import { RELIC_SHAPES } from './relicShapes.js';
import { SWAY_STEPS, bend, isSwaying, swayName } from './swaying.js';

export const SEA_FRAME = Object.freeze({ width: 120, height: 84 });
export const SEA_SHAPES = Object.freeze({ ...PLANT_SHAPES, ...REEF_SHAPES, ...RELIC_SHAPES });

const OUTLINE_INK = 'K';
const SOFT_INK = 'e';
const COLUMNS = 10;
const BARE = Object.freeze([Prop.SEA_PEBBLES, Prop.SEA_SHELL]);
const SOFT = Object.freeze([Prop.SEAGRASS, Prop.GLOW_WEED]);

const STILL = Object.freeze([0]);

const DRAWINGS = Object.freeze(
  Object.entries(SEA_SHAPES).flatMap(([type, variants]) =>
    variants.flatMap((draw, variant) =>
      (isSwaying(type) ? SWAY_STEPS : STILL).map((step) =>
        Object.freeze({ type, draw, step, name: swayName(`${type}-${variant}`, step) }),
      ),
    ),
  ),
);

export const SEA_SHEET = Object.freeze({
  frame: SEA_FRAME,
  columns: COLUMNS,
  count: Math.ceil(DRAWINGS.length / COLUMNS) * COLUMNS,
});

export const isSeaProp = ({ type }) => type in SEA_SHAPES;

const finish = (type, grid) => {
  if (BARE.includes(type)) return grid;
  return outline(grid, SOFT.includes(type) ? SOFT_INK : OUTLINE_INK);
};

export const drawSea = () =>
  DRAWINGS.map(({ type, name, draw, step }) => {
    const sketch = createSketch(SEA_FRAME);
    draw(sketch);
    const { width, height, cells } = sketch;
    const upright = { width, height, cells };
    return { type, name, grid: finish(type, step === 0 ? upright : bend(type, upright, step)) };
  });
