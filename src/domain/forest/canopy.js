import { Prop } from '../props.js';

const REACH = 4;
const CROWN_LIFT = 3;
const FULL_COVER = 1.7;
const NO_COVER = Object.freeze({ isEmpty: true, columns: 0, rows: 0, values: Object.freeze([]) });

const CROWNS = Object.freeze({
  [Prop.ARAUCARIA]: 0.8,
  [Prop.CANOPY_TREE]: 0.8,
  [Prop.IMBUIA]: 1.1,
  [Prop.GREAT_IMBUIA]: 2.4,
  [Prop.TREE_FERN]: 0.35,
});

const known = new WeakMap();

const shadeAround = (values, { columns, rows }, { type, column, row }) => {
  const center = row - CROWN_LIFT;
  for (let y = Math.max(0, center - REACH); y <= Math.min(rows - 1, center + REACH); y += 1) {
    for (let x = Math.max(0, column - REACH); x <= Math.min(columns - 1, column + REACH); x += 1) {
      const nearness = 1 - Math.hypot(x - column, y - center) / (REACH + 1);
      if (nearness > 0) values[y * columns + x] += CROWNS[type] * nearness;
    }
  }
};

const measure = (map) => {
  const trees = map.props.filter(({ type }) => type in CROWNS);
  if (trees.length === 0) return NO_COVER;
  const { columns, rows } = map;
  const values = new Float32Array(columns * rows);
  trees.forEach((tree) => shadeAround(values, map, tree));
  return { isEmpty: false, columns, rows, values: values.map((value) => Math.min(1, value / FULL_COVER)) };
};

export const canopyOf = (map) => {
  if (!known.has(map)) known.set(map, measure(map));
  return known.get(map);
};

export const coverAt = ({ columns, rows, values }, { column, row }) => {
  const [x, y] = [Math.round(column), Math.round(row)];
  const isInside = x >= 0 && y >= 0 && x < columns && y < rows;
  return isInside ? values[y * columns + x] : 0;
};
