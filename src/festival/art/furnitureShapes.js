import { block } from '../../library/art/brushes.js';
import { part } from '../../people/pixelGrid.js';

const TOP = 27;
const FRONT = 34;
const LEGS = 42;

const scallops = (width, ink) => part(0, 0, [`${ink}${ink}${ink}.`.repeat(Math.ceil(width / 4)).slice(0, width)]);

export const clothTable = (x, width, { light, shade, hem }) => [
  block(x + 2, LEGS, 3, 4, 'e'),
  block(x + width - 5, LEGS, 3, 4, 'e'),
  block(x, TOP, width, 7, light),
  block(x, FRONT, width, 7, shade),
  block(x, FRONT - 1, width, 1, hem),
  { ...scallops(width, shade), x, y: FRONT + 7 },
];

export const woodTable = (x, width) => [
  block(x + 2, FRONT + 3, 3, 9, 'e'),
  block(x + width - 5, FRONT + 3, 3, 9, 'e'),
  block(x, TOP, width, 7, 'b'),
  block(x, TOP + 2, width, 1, 'd'),
  block(x, TOP + 5, width, 1, 'd'),
  block(x, FRONT, width, 3, 'd'),
  block(x, FRONT + 2, width, 1, 'e'),
];

export const basket = (x, y, contents = []) => [
  part(x, y + 3, ['bybybybyb', 'ybybybyby', '.bdbdbdb.', '.dbdbdbd.', '..ddddd..']),
  ...contents.map(({ x: right, y: down, rows }) => part(x + right, y + down, rows)),
  part(x, y + 2, ['b.......b']),
];
