import { part } from '../../pixelGrid.js';
import { BACK_CROWN, CROWN, SIDE_CROWN } from './crown.js';

const KNOT = part(10, 1, [
  '..eeee..',
  '.eeffee.',
  '.eefeed.',
  '..eeed..',
  '.yyyyyy.',
]);

const SIDE_KNOT = part(7, 1, [
  '..eeee..',
  '.eeffee.',
  '.eefeed.',
  '..eeed..',
  '..yyyy..',
]);

const SHAVED_SIDES = part(5, 12, [
  '.dedddddddddddded.',
  '.dd............dd.',
  '..d............d..',
]);

const SIDE_SHAVE = part(6, 13, [
  '.dedededed......',
  '.eddededd.......',
  '.dededed........',
  '.edddede........',
  '..dedded........',
  '...ddd..........',
]);

const BACK_SHAVE = part(6, 13, [
  '.dededededededd.',
  '.edddedddeddded.',
  '.dededededededd.',
  '.edddedddeddded.',
  '.dededededededd.',
  '..dddedddedddd..',
  '...dddddddddd...',
]);

export const TOPKNOT = Object.freeze({
  behind: Object.freeze([KNOT]),
  sideBehind: Object.freeze([SIDE_KNOT]),
  front: Object.freeze([CROWN, SHAVED_SIDES]),
  side: Object.freeze([SIDE_CROWN, SIDE_SHAVE]),
  back: Object.freeze([BACK_CROWN, BACK_SHAVE, KNOT]),
});
