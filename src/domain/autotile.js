const EDGES = Object.freeze([
  Object.freeze({ bit: 1, x: 0, y: -1 }),
  Object.freeze({ bit: 4, x: 1, y: 0 }),
  Object.freeze({ bit: 16, x: 0, y: 1 }),
  Object.freeze({ bit: 64, x: -1, y: 0 }),
]);

const CORNERS = Object.freeze([
  Object.freeze({ bit: 2, x: 1, y: -1, requires: 1 | 4 }),
  Object.freeze({ bit: 8, x: 1, y: 1, requires: 4 | 16 }),
  Object.freeze({ bit: 32, x: -1, y: 1, requires: 16 | 64 }),
  Object.freeze({ bit: 128, x: -1, y: -1, requires: 64 | 1 }),
]);

const isRelevantMask = (mask) =>
  CORNERS.every(({ bit, requires }) => (mask & bit) === 0 || (mask & requires) === requires);

const SHAPES = new Map(
  Array.from({ length: 256 }, (_, mask) => mask)
    .filter(isRelevantMask)
    .map((mask, index) => [mask, index]),
);

export const SHAPE_COUNT = SHAPES.size;

export const resolveShape = (belongs, column, row) => {
  const collect = (mask, { bit, x, y }) => (belongs(column + x, row + y) ? mask | bit : mask);
  const edges = EDGES.reduce(collect, 0);
  const corners = CORNERS.filter(({ requires }) => (edges & requires) === requires);
  return SHAPES.get(corners.reduce(collect, edges));
};
