const COLUMN_FACTOR = 374761393;
const ROW_FACTOR = 668265263;
const MIX_FACTOR = 1274126177;

export const pickVariant = (column, row, count) => {
  const seed = Math.imul(column + 1, COLUMN_FACTOR) ^ Math.imul(row + 1, ROW_FACTOR);
  const mixed = Math.imul(seed ^ (seed >>> 13), MIX_FACTOR);
  return ((mixed ^ (mixed >>> 16)) >>> 0) % count;
};
