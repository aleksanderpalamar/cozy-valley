import { Direction } from '../../domain/direction.js';
import { FurnitureKind } from '../../domain/home/furnitureKinds.js';
import { part } from '../../people/pixelGrid.js';
import { raster } from '../../lighthouse/art/raster.js';
import { FURNITURE_FRAME, bar, flip, stand } from './furnitureFrame.js';

const { LEFT, RIGHT, UP } = Direction;

const DOT_COLUMNS = 12;
const DOT_ROWS = 6;

const quiltInk = (column, row) => {
  const shift = Math.floor(row / DOT_ROWS) % 2 === 0 ? 0 : DOT_COLUMNS / 2;
  const isDot = row % DOT_ROWS < 2 && row % DOT_ROWS >= 0 && (column + shift) % DOT_COLUMNS < 2;
  return isDot ? 'H' : 'G';
};

const quilt = (width, height) => raster(0, 0, width, height, (column, row) => quiltInk(column + 8, row + 3)).rows;

const FROM_BEHIND = Object.freeze([
  ...bar('q', 32),
  ...bar('b', 32, 3),
  ...quilt(30, 20).map((row) => `F${row}F`),
  ...bar('f', 32, 3),
  ...bar('p', 32, 2),
  ...Array(5).fill('ppppwwwwwwwwwwwwwwwwwwwwwwwwpppp'),
  ...bar('p', 32, 2),
  ...bar('q', 32, 2),
  ...bar('b', 32, 4),
  ...bar('d', 32),
  ...bar('b', 32, 5),
  ...bar('d', 32, 2),
]);

const PILLOW_ROWS = 24;
const pillowInk = (row) => (row > 3 && row < PILLOW_ROWS - 4 ? 'pwwwwwwfpp' : 'pppppppppp');

const MATTRESS = Object.freeze(
  quilt(26, PILLOW_ROWS).map((row, line) => `${pillowInk(line)}ffff${row}`),
);

const SIDE_VIEW = Object.freeze([
  'qqqq............................................',
  ...Array(5).fill('bbbd............................................'),
  ...MATTRESS.map((row, line) => `bbbd${row}${line < 4 ? '....' : line === 4 ? 'qqqq' : 'bbbd'}`),
  `bbbd${'f'.repeat(14)}${'F'.repeat(26)}bbbd`,
  `bbbd${'f'.repeat(14)}${'F'.repeat(26)}bbbd`,
  `bbbd${'b'.repeat(40)}bbbd`,
  `bbbd${'b'.repeat(40)}bbbd`,
  `bbbd${'d'.repeat(40)}bbbd`,
  `bbbd${'.'.repeat(40)}bbbd`,
  `dddd${'.'.repeat(40)}dddd`,
]);

const lyingRug = () => {
  const [width, height] = [46, 62];
  const inkAt = (column, row) => {
    const edge = Math.min(column, row, width - 1 - column, height - 1 - row);
    if (edge < 2) return 'R';
    if (edge === 2) return 'Y';
    if (edge < 5) return 'R';
    const reach = Math.abs(column - (width - 1) / 2) / 14 + Math.abs(row - (height - 1) / 2) / 20;
    if (reach < 0.5) return 'Y';
    return reach < 1 ? 'R' : 'c';
  };
  const x = (FURNITURE_FRAME.width - width) / 2;
  const y = FURNITURE_FRAME.height - height - 2;
  const fringe = Array.from({ length: width }, (_, column) => (column % 2 === 0 ? 'Y' : '.')).join('');
  return [raster(x, y, width, height, inkAt), part(x, y - 1, [fringe]), part(x, y + height, [fringe])];
};

export const BED_SHAPES = Object.freeze({
  [FurnitureKind.BED]: Object.freeze({
    [UP]: [stand(FROM_BEHIND)],
    [RIGHT]: [stand(SIDE_VIEW)],
    [LEFT]: [stand(flip(SIDE_VIEW))],
  }),
  [FurnitureKind.RUG]: Object.freeze({ [RIGHT]: lyingRug() }),
});
