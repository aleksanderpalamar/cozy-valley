import { block, put } from '../../library/art/brushes.js';
import { CENTER, GROUND } from './canvasSize.js';
import { raster } from './raster.js';

const VIEWS = Object.freeze([
  Object.freeze({ sky: 's', low: 'w', sea: 'u', glint: 's' }),
  Object.freeze({ sky: 'm', low: 'n', sea: 'm', glint: 'u' }),
  Object.freeze({ sky: 'a', low: 'h', sea: 'n', glint: 'a' }),
]);

const isStar = (column, row) => (column * 7 + row * 5) % 23 === 3;

const galleryGlass = (state) => {
  const { sky, low, sea, glint } = VIEWS[state];
  const view = raster(CENTER - 8, GROUND - 19, 16, 16, (column, row) => {
    if (row >= 10) return (column + row * 3) % 7 === 0 ? glint : sea;
    if (row >= 8) return low;
    if (state === 1 && isStar(column, row)) return 'w';
    return sky;
  });
  return [
    view,
    block(CENTER - 8, GROUND - 21, 16, 2, 'd'),
    block(CENTER - 8, GROUND - 21, 16, 1, 'o'),
    block(CENTER - 8, GROUND - 19, 1, 16, 'd'),
    block(CENTER - 8, GROUND - 3, 16, 3, 'd'),
    block(CENTER - 8, GROUND - 3, 16, 1, 'y'),
  ];
};

const windowSeat = () => [
  block(CENTER - 15, GROUND - 9, 30, 9, 'b'),
  block(CENTER - 15, GROUND - 3, 30, 3, 'd'),
  block(CENTER - 1, GROUND - 8, 1, 6, 'd'),
  block(CENTER - 15, GROUND - 14, 30, 6, 'r'),
  block(CENTER - 14, GROUND - 15, 28, 2, 'i'),
  block(CENTER - 9, GROUND - 13, 7, 2, 'i'),
  put(['.yyyyyy.', 'ywyyyyyo', 'yyyyyyyo', 'yyyyyyoo', '.oooooo.'], CENTER + 5, GROUND - 19),
];

const SHELLS = Object.freeze([
  Object.freeze(['.ii.', 'iwii', 'iiri', '.rr.']),
  Object.freeze(['.ww.', 'wppw', 'pwop', '.oo.']),
  Object.freeze(['..v.', '.vvv', 'vwvv', 'vvv.']),
  Object.freeze(['s...', 'ss..', 'swu.', 'ssuu']),
  Object.freeze(['.yy.', 'ywyo', 'yyoo', '.o..']),
]);

const shellShelf = () => [
  block(CENTER - 15, GROUND - 34, 30, 34, 'b'),
  block(CENTER - 15, GROUND - 34, 30, 2, 'y'),
  ...[0, 1, 2].flatMap((shelf) => [
    block(CENTER - 13, GROUND - 31 + shelf * 10, 26, 8, 'e'),
    ...[0, 1, 2, 3, 4].map((index) =>
      put(SHELLS[(index + shelf * 2) % SHELLS.length], CENTER - 12 + index * 5, GROUND - 27 + shelf * 10),
    ),
  ]),
];

const sag = (column) => Math.round(9 * (1 - ((column - 19) / 19) ** 2));

const hammock = () => [
  block(CENTER - 23, GROUND - 30, 3, 30, 'b'),
  block(CENTER + 20, GROUND - 30, 3, 30, 'b'),
  block(CENTER - 24, GROUND - 2, 5, 2, 'd'),
  block(CENTER + 19, GROUND - 2, 5, 2, 'd'),
  raster(CENTER - 20, GROUND - 26, 40, 22, (column, row) => {
    const top = sag(Math.min(column, 38));
    if (row < top || row > top + 9) return null;
    if (row > top + 7) return 'n';
    return Math.floor(column / 4) % 2 === 0 ? 'u' : 'w';
  }),
  put(['.pppppp.', 'pwwwwwwp', 'pwwwwwpp', '.pppppp.'], CENTER - 15, GROUND - 25),
];

export const ROOM_SHAPES = Object.freeze({
  'gallery-glass': galleryGlass,
  'window-seat': windowSeat,
  'shell-shelf': shellShelf,
  hammock,
});
