import { part } from '../../pixelGrid.js';
import { BACK_CROWN, CROWN, PARTED_FRINGE, SIDE_CROWN, SIDE_FRINGE } from './crown.js';

const ROOTS = part(5, 15, [
  '.ee............ed.',
  '.ed............dd.',
  '.ed............dd.',
  '.ee............ed.',
]);

const PLAIT = part(5, 19, [
  '.eed',
  'eeed',
  'edde',
  'eeed',
  'edde',
  'eeed',
  '.yy.',
  '.eed',
  '.ed.',
]);

const PLAIT_GAP = 14;

const SIDE_NAPE = part(5, 15, [
  'eeeeeeeeded.......',
  'eeeeeeeed.........',
  '.eeeeeeed.........',
  '.eeeeeed..........',
  '..eeeeed..........',
]);

const SIDE_PLAIT = part(8, 19, [
  '.eeed',
  '.eeed',
  '.edde',
  '.eeed',
  '.edde',
  '.eeed',
  '..yy.',
  '..eed',
  '..ed.',
]);

const BACK_PARTING = part(5, 13, [
  '.eefeedeedeedeeed.',
  '.eefeeeeedeeeedee.',
  '.eeeedeeedeeedeed.',
  '.eeeedeeedeeedeed.',
  '.eeeeeeeedeeeeeed.',
  '.eeedeeeedeeedeed.',
  '.eedeeeeddeeeeded.',
  '...ddeedcbdeedd...',
  '.....ddccbbdd.....',
]);

const plaits = [PLAIT, part(PLAIT.x + PLAIT_GAP, PLAIT.y, PLAIT.rows)];

export const BRAIDS = Object.freeze({
  front: Object.freeze([CROWN, PARTED_FRINGE, ROOTS]),
  side: Object.freeze([SIDE_CROWN, SIDE_FRINGE, SIDE_NAPE]),
  back: Object.freeze([BACK_CROWN, BACK_PARTING]),
  loose: Object.freeze({
    front: Object.freeze(plaits),
    side: Object.freeze([SIDE_PLAIT]),
    back: Object.freeze(plaits),
  }),
});
