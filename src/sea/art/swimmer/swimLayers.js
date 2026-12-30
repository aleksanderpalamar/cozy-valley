import { compose, move, outline, overlay } from '../../../people/pixelGrid.js';
import { HEADROOM, SWIM_FRAME, WATER_ROW } from './swimFrame.js';

const INK = 'k';
export const WET = '~';
export const Foam = Object.freeze({ BRIGHT: '*', SOFT: '+' });

const EMPTY = Object.freeze({ ...SWIM_FRAME, cells: Array(SWIM_FRAME.width * SWIM_FRAME.height).fill(null) });
const FOAMS = Object.freeze(Object.values(Foam));

const soakCell = (cell) => (cell === null || FOAMS.includes(cell) || cell.startsWith(WET) ? cell : `${WET}${cell}`);

export const bare = (...pieces) => compose(SWIM_FRAME, pieces.flat().map((piece) => move(piece, 0, HEADROOM)));
export const body = (...pieces) => outline(bare(...pieces), INK);
export const soaked = (grid) => ({ ...grid, cells: grid.cells.map(soakCell) });
export const stack = (...layers) => layers.reduce((below, above) => overlay(below, above), EMPTY);

export const soakBelow = (grid, row = WATER_ROW) => ({
  ...grid,
  cells: grid.cells.map((cell, index) => (index < row * grid.width ? cell : soakCell(cell))),
});

const isBody = (cell) => cell !== null && !FOAMS.includes(cell);

export const lapAround = (grid, step, row = WATER_ROW) => {
  const start = row * grid.width;
  const line = grid.cells.slice(start, start + grid.width).map(isBody);
  const [first, last] = [line.indexOf(true), line.lastIndexOf(true)];
  if (first < 0) return grid;
  const cells = [...grid.cells];
  for (let column = Math.max(0, first - 3); column <= Math.min(grid.width - 1, last + 3); column += 1) {
    const beat = (column + step * 2) % 7;
    if (beat < 4) cells[start + column] = beat === 0 ? Foam.SOFT : Foam.BRIGHT;
    if (beat === 5) cells[start + grid.width + column] = Foam.SOFT;
  }
  return { ...grid, cells };
};
