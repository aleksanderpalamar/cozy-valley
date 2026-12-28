import { part } from '../../pixelGrid.js';
import { BACK_CROWN, CROWN, SIDE_CROWN } from './crown.js';
import { BACK_CUT, SIDE_CUT } from './short.js';

const VOLUME = part(10, 5, [
  '..eeeeeee..',
]);

const PARTING = part(9, 6, [
  'd',
  'd',
  'd',
  'd',
  'd',
  'd',
]);

const COMBED_FRINGE = part(5, 12, [
  '.eeddeeffffeeeeed.',
  '.ed...eeeffeeeeed.',
  '.ed......eeeeeeed.',
  '..d...........eed.',
]);

const SIDE_SWEEP = part(15, 12, [
  'eeeeeed.',
  '.eeefed.',
  '....eed.',
]);

export const SIDE_PART = Object.freeze({
  front: Object.freeze([VOLUME, CROWN, PARTING, COMBED_FRINGE]),
  side: Object.freeze([SIDE_CROWN, SIDE_CUT, SIDE_SWEEP]),
  back: Object.freeze([VOLUME, BACK_CROWN, BACK_CUT]),
});
