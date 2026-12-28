import { Direction } from '../direction.js';
import { sizeOf } from './furniture.js';

export const frontTilesOf = (piece) => {
  const { column, row, facing } = piece;
  const { width, depth } = sizeOf(piece);
  const across = Array.from({ length: width }, (_, step) => column + step);
  const along = Array.from({ length: depth }, (_, step) => row - step);
  switch (facing) {
    case Direction.LEFT:
      return along.map((line) => ({ column: column - 1, row: line }));
    case Direction.RIGHT:
      return along.map((line) => ({ column: column + width, row: line }));
    case Direction.UP:
      return across.map((place) => ({ column: place, row: row - depth }));
    default:
      return across.map((place) => ({ column: place, row: row + 1 }));
  }
};
