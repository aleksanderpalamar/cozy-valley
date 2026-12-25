import { part } from '../../pixelGrid.js';
import { BACK_CROWN, CROWN, PARTED_FRINGE, SIDE_CROWN, SIDE_FRINGE } from './crown.js';

const column = (row, count) => Array(count).fill(row);

const MANE = part(5, 15, [
  ...column('eeed..........deed', 9),
  'eeeddd......dddeed',
  'eeeddd......dddeed',
  '.eedd........dded.',
  '..dd..........dd..',
]);

const LOCKS = part(5, 15, [
  ...column('.ee............ed.', 6),
]);

const SIDE_MANE = part(4, 15, [
  ...column('eeeeeeeeeed........', 5),
  'eeefeeeeed.........',
  ...column('eeefeeeed..........', 4),
  'eeeeeeedd..........',
  '.eeeeedd...........',
  '..dddd.............',
]);

const BACK_MANE = part(5, 18, [
  ...column('eeeeeeeeeeeeeeeedd', 2),
  ...column('eeeefeeedeeeeeeedd', 5),
  'eeeeeeeeeedeeeeedd',
  '.eedeeeedeeedeedd.',
  '..ddddddddddddd...',
]);

export const LONG = Object.freeze({
  behind: Object.freeze([MANE]),
  front: Object.freeze([CROWN, PARTED_FRINGE, LOCKS]),
  side: Object.freeze([SIDE_CROWN, SIDE_FRINGE, SIDE_MANE]),
  back: Object.freeze([BACK_CROWN, BACK_MANE]),
});
