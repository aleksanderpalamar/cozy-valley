import { part } from '../../pixelGrid.js';
import { BACK_CROWN, CROWN, SIDE_CROWN, SWEPT_FRINGE } from './crown.js';

const TUFTS = part(8, 5, [
  '..ee...ee...',
]);

const SIDEBURNS = part(6, 15, [
  'ed............dd',
  '.d............d.',
]);

export const SIDE_CUT = part(5, 13, [
  'eeeeeeeeeeeeed.ed.',
  'eeeeeeeeeeed......',
  '.eeeeeeded........',
  '.eeeeed...........',
  '..eeed............',
  '..ddd.............',
]);

export const BACK_CUT = part(7, 18, [
  '.eeeeeeeeeedd.',
  '..dedeedeedd..',
]);

export const SHORT = Object.freeze({
  front: Object.freeze([TUFTS, CROWN, SWEPT_FRINGE, SIDEBURNS]),
  side: Object.freeze([TUFTS, SIDE_CROWN, SIDE_CUT]),
  back: Object.freeze([TUFTS, BACK_CROWN, BACK_CUT]),
});
