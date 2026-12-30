import { Direction } from './direction.js';
import { TILE_SIZE } from './terrain.js';

const OFFSETS = Object.freeze({
  [Direction.UP]: Object.freeze({ x: 0, y: -1 }),
  [Direction.DOWN]: Object.freeze({ x: 0, y: 1 }),
  [Direction.LEFT]: Object.freeze({ x: -1, y: 0 }),
  [Direction.RIGHT]: Object.freeze({ x: 1, y: 0 }),
});

export const stepOf = (facing) => OFFSETS[facing];

export const resolveTarget = (feet, facing) => ({
  column: Math.floor(feet.x / TILE_SIZE) + OFFSETS[facing].x,
  row: Math.floor(feet.y / TILE_SIZE) + OFFSETS[facing].y,
});
