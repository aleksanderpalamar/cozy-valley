import { part } from '../../pixelGrid.js';
import { BACK_CROWN, CROWN, SIDE_CROWN, SIDE_FRINGE, SWEPT_FRINGE } from './crown.js';

const PEEKING_TAIL = part(20, 7, [
  '.yee.',
  'yyeee',
  '.eeee',
  '.eeed',
  '..eed',
  '..eed',
  '..ed.',
]);

const SIDEBURNS = part(6, 15, [
  'ee............ed',
  'ed............dd',
  '.d............d.',
]);

const SIDE_TAIL = part(0, 8, [
  '..eeey..',
  '.eeeeyy.',
  'eefeey..',
  'eefee...',
  'eefee...',
  'eefed...',
  'eeeed...',
  'eeeed...',
  '.eeed...',
  '.eed....',
  '..d.....',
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

const BACK_TAIL = part(10, 9, [
  '.yyyyyy.',
  '..eeed..',
  '.eefeed.',
  'eeffeeed',
  'eefeeeed',
  'eefeeeed',
  'eefeeeed',
  'eeeeeedd',
  '.eeeeed.',
  '.eeeeed.',
  '.eeeedd.',
  '..eeed..',
  '..eed...',
  '...d....',
]);

export const PONYTAIL = Object.freeze({
  behind: Object.freeze([PEEKING_TAIL]),
  sideBehind: Object.freeze([SIDE_TAIL]),
  front: Object.freeze([CROWN, SWEPT_FRINGE, SIDEBURNS]),
  side: Object.freeze([SIDE_CROWN, SIDE_FRINGE, SIDE_NAPE]),
  back: Object.freeze([BACK_CROWN, BACK_NAPE, BACK_TAIL]),
});
