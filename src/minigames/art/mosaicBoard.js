import { MOSAIC_COLUMNS, mosaic } from '../../domain/minigames/mosaic.js';
import { block } from '../../library/art/brushes.js';
import { centerIn, createBackdrop, createBoardView, createCursor } from './boardFrame.js';
import { SHELL_NAMES, SHELL_SHAPES } from './pieceShapes.js';

const CELL = Object.freeze({ width: 15, height: 14 });
const EDGE = 4;
const SIZE = Object.freeze({ width: MOSAIC_COLUMNS * CELL.width + 2 * EDGE, height: 5 * CELL.height + 2 * EDGE });
const FOLD_X = EDGE + (MOSAIC_COLUMNS * CELL.width) / 2;

const cellAt = (index) => ({
  x: EDGE + (index % MOSAIC_COLUMNS) * CELL.width,
  y: EDGE + Math.floor(index / MOSAIC_COLUMNS) * CELL.height,
  ...CELL,
});

const HOLLOW = Object.freeze(['..bbbbb..', '.b.....b.', 'b.......b', 'b.......b', '.b.....b.', '..bbbbb..']);

const foldLine = Array.from({ length: 12 }, (_, step) => block(Math.floor(FOLD_X), 5 + step * 6, 1, 3, 'b'));

const nameOf = (shell) => (shell === null ? 'vazio' : SHELL_NAMES[shell]);

export const createMosaicBoard = (play, { isEditing = true } = {}) => {
  const blanks = mosaic.blanksOf(play);
  const cells = mosaic.cellsOf(play);
  const pieces = cells.flatMap((shell, index) => {
    if (shell !== null) return [centerIn(cellAt(index), SHELL_SHAPES[shell])];
    return blanks.includes(index) ? [centerIn(cellAt(index), HOLLOW)] : [];
  });
  return createBoardView({
    size: SIZE,
    label: 'Desenho de conchas na areia, com uma linha de dobra no meio',
    parts: [...createBackdrop(SIZE, 'p', 'b'), ...foldLine, ...pieces, ...(isEditing ? createCursor(cellAt(blanks[play.cursor])) : [])],
    spots: isEditing
      ? blanks.map((cell, index) => ({
          ...cellAt(cell),
          label: `Lugar ${index + 1}: ${nameOf(play.filled[index])}`,
        }))
      : [],
  });
};
