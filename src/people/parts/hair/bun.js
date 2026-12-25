import { part } from '../../pixelGrid.js';
import { BACK_CROWN, CROWN, PARTED_FRINGE, SIDE_CROWN, SIDE_FRINGE } from './crown.js';

const KNOT = part(9, 2, [
  '..eeeeee..',
  '.eefffeed.',
  'eeffeeeedd',
  'eeeeeeeedd',
  '.yyyyyyyy.',
]);

const SIDE_KNOT = part(2, 3, [
  '..eeee...',
  '.eeffeed.',
  'eeffeeedd',
  'eefeeeedd',
  'eeeeeeedy',
  '.eeeeddyy',
  '..ddddyy.',
]);

const WISPS = part(6, 15, [
  'ee............ed',
  '.d............d.',
]);

const SIDE_NAPE = part(5, 15, [
  '.eeeeeed..........',
  '.eeeeed...........',
  '..eeed............',
  '..ddd.............',
]);

const BACK_NAPE = part(7, 18, [
  '.eeeeeeeeeedd.',
  '..dddddddddd..',
]);

export const BUN = Object.freeze({
  behind: Object.freeze([KNOT]),
  sideBehind: Object.freeze([SIDE_KNOT]),
  front: Object.freeze([CROWN, PARTED_FRINGE, WISPS]),
  side: Object.freeze([SIDE_CROWN, SIDE_FRINGE, SIDE_NAPE]),
  back: Object.freeze([BACK_CROWN, BACK_NAPE, KNOT]),
});
