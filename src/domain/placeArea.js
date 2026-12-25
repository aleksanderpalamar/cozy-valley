import { TILE_SIZE } from './terrain.js';

export const describeArea = ({ column, row }, { width, height }) => {
  const left = column * TILE_SIZE;
  const bottom = (row + 1) * TILE_SIZE;
  return {
    left,
    right: left + width * TILE_SIZE,
    top: bottom - height * TILE_SIZE,
    bottom,
  };
};
