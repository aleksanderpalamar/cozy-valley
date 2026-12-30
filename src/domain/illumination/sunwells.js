import { TILE_SIZE } from '../terrain.js';
import { pickVariant } from '../variation.js';

const APART = Object.freeze({ columns: 9, rows: 8 });
const WIDTHS = Object.freeze([20, 34, 26]);
const LENGTH = 118;

const isFree = ({ solid }, column, row) => solid[row]?.[column] === false;

export const findSunwells = (map) => {
  const wells = [];
  for (let row = 1; row < map.rows - 3; row += APART.rows) {
    for (let column = 2; column < map.columns; column += APART.columns) {
      const place = { column: column + pickVariant(column, row, 6), row: row + pickVariant(row, column, 5) };
      if (!isFree(map, place.column, place.row)) continue;
      wells.push({
        x: (place.column + 0.5) * TILE_SIZE,
        y: place.row * TILE_SIZE,
        width: WIDTHS[pickVariant(column, row, WIDTHS.length)],
        length: LENGTH,
      });
    }
  }
  return wells;
};
