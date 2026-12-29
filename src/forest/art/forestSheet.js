import { Prop } from '../../domain/props.js';
import { outline } from '../../people/pixelGrid.js';
import { RELIC_SHAPES } from './relicShapes.js';
import { createSketch } from './sketch.js';
import { TREE_SHAPES } from './treeShapes.js';
import { UNDERGROWTH_SHAPES } from './undergrowthShapes.js';

export const OUTLINE_INK = 'K';
export const FOREST_FRAME = Object.freeze({ width: 96, height: 100 });
export const FOREST_SHAPES = Object.freeze({ ...TREE_SHAPES, ...UNDERGROWTH_SHAPES, ...RELIC_SHAPES });

const BARE = Object.freeze([Prop.LEAF_LITTER]);
const SOFT = Object.freeze([Prop.FERN, Prop.UNDERGROWTH]);
const SOFT_INK = 'e';
const COLUMNS = 10;

const DRAWINGS = Object.freeze(
  Object.entries(FOREST_SHAPES).flatMap(([type, variants]) =>
    variants.map((draw, variant) => Object.freeze({ type, name: `${type}-${variant}`, draw })),
  ),
);

export const FOREST_SHEET = Object.freeze({
  frame: FOREST_FRAME,
  columns: COLUMNS,
  count: Math.ceil(DRAWINGS.length / COLUMNS) * COLUMNS,
});

export const isForestProp = ({ type }) => type in FOREST_SHAPES;

const finish = (type, grid) => {
  if (BARE.includes(type)) return grid;
  return outline(grid, SOFT.includes(type) ? SOFT_INK : OUTLINE_INK);
};

export const drawForest = () =>
  DRAWINGS.map(({ type, name, draw }) => {
    const sketch = createSketch(FOREST_FRAME);
    draw(sketch);
    const { width, height, cells } = sketch;
    const grid = { width, height, cells };
    return { type, name, grid: finish(type, grid) };
  });
