import { TILE_SIZE } from './terrain.js';

export const FEET_CENTER_OFFSET_Y = 13;

const HALF_TILE = 0.5;

export const toLocation = ({ x, y }, facing) => ({
  column: x / TILE_SIZE - HALF_TILE,
  row: y / TILE_SIZE - HALF_TILE,
  facing,
});

export const toPixels = ({ column, row }) => ({
  x: (column + HALF_TILE) * TILE_SIZE,
  y: (row + HALF_TILE) * TILE_SIZE,
});

export const isStandable = (map, location) => {
  const { x, y } = toPixels(location);
  const column = Math.floor(x / TILE_SIZE);
  const row = Math.floor((y + FEET_CENTER_OFFSET_Y) / TILE_SIZE);
  return !(map.solid[row]?.[column] ?? true);
};
