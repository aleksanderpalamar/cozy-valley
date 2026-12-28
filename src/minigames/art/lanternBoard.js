import { LANTERNS_PER_LINE, lanterns } from '../../domain/minigames/lanterns.js';
import { block } from '../../library/art/brushes.js';
import { centerIn, createBackdrop, createBoardView, createCursor } from './boardFrame.js';
import { LANTERN_NAMES, LANTERN_SHAPES } from './pieceShapes.js';

const CELL = Object.freeze({ width: 15, height: 20 });
const EDGE = 5;
const LINES = 3;
const SIZE = Object.freeze({ width: LANTERNS_PER_LINE * CELL.width + 2 * EDGE, height: LINES * CELL.height + 2 * EDGE });
const HOLLOW = Object.freeze(['...aa...', '.aaaaaa.', 'a......a', 'a......a', 'a......a', '.aaaaaa.', '...aa...']);
const STARS = Object.freeze([[9, 25], [52, 6], [88, 27], [121, 8], [30, 47], [102, 48], [70, 66]]);

const cellAt = (index) => ({
  x: EDGE + (index % LANTERNS_PER_LINE) * CELL.width,
  y: EDGE + Math.floor(index / LANTERNS_PER_LINE) * CELL.height,
  ...CELL,
});

const cords = Array.from({ length: LINES }, (_, line) =>
  block(2, EDGE + line * CELL.height + 3, SIZE.width - 4, 1, 'b'),
);

const nameOf = (lantern) => (lantern === null ? 'vazio' : LANTERN_NAMES[lantern]);

export const createLanternBoard = (play, { isEditing = true } = {}) => {
  const blanks = lanterns.blanksOf(play);
  return createBoardView({
    size: SIZE,
    label: 'Três fileiras de lanternas, com alguns lugares vazios',
    parts: [
      ...createBackdrop(SIZE, 'm', 'd'),
      ...STARS.map(([x, y]) => block(x, y, 1, 1, 'h')),
      ...cords,
      ...lanterns
        .cellsOf(play)
        .map((lantern, index) => centerIn(cellAt(index), lantern === null ? HOLLOW : LANTERN_SHAPES[lantern])),
      ...(isEditing ? createCursor(cellAt(blanks[play.cursor]), 'w') : []),
    ],
    spots: !isEditing ? [] : blanks.map((cell, index) => ({
      ...cellAt(cell),
      label: `Fileira ${Math.floor(cell / LANTERNS_PER_LINE) + 1}, lugar ${(cell % LANTERNS_PER_LINE) + 1}: ${nameOf(play.filled[index])}`,
    })),
  });
};
