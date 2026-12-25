import { TILE_SIZE } from './terrain.js';

export const FEET_CENTER_OFFSET_Y = 13;

const HALF_TILE = 0.5;
const HALF_FEET = Object.freeze({ width: 5, height: 3 });
const EDGE = 1;

export const toLocation = ({ x, y }, facing) => ({
  column: x / TILE_SIZE - HALF_TILE,
  row: y / TILE_SIZE - HALF_TILE,
  facing,
});

export const toPixels = ({ column, row }) => ({
  x: (column + HALF_TILE) * TILE_SIZE,
  y: (row + HALF_TILE) * TILE_SIZE,
});

export const tilesUnderFeet = (location) => {
  const { x, y } = toPixels(location);
  const feet = y + FEET_CENTER_OFFSET_Y;
  const { width, height } = HALF_FEET;
  const columns = new Set([x - width, x + width - EDGE].map((left) => Math.floor(left / TILE_SIZE)));
  const rows = new Set([feet - height, feet + height - EDGE].map((top) => Math.floor(top / TILE_SIZE)));
  return [...rows].flatMap((row) => [...columns].map((column) => ({ column, row })));
};

export const isStandable = (map, location) => {
  const { x, y } = toPixels(location);
  const column = Math.floor(x / TILE_SIZE);
  const row = Math.floor((y + FEET_CENTER_OFFSET_Y) / TILE_SIZE);
  return !(map.solid[row]?.[column] ?? true);
};
