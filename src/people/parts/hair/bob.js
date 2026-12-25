import { part } from '../../pixelGrid.js';
import { BACK_CROWN, CROWN, FULL_FRINGE, SIDE_CROWN, SIDE_FRINGE } from './crown.js';

const LOCKS = part(5, 15, [
  '.eee..........eed.',
  '.eed..........eed.',
  '.eed..........ded.',
  '.eee..........eed.',
  '.eeed........eeed.',
  '..eed........eed..',
  '...d..........d...',
]);

const SIDE_LOCKS = part(5, 15, [
  'eeeeeeeeeed.......',
  'eeeeeeeeeed.......',
  'eeeeeeeeeed.......',
  'eeeeeeeeeee.......',
  'eeeeeeeeeed.......',
  '.eeeeeeeed........',
  '..ddddddd.........',
]);

const BACK_LOCKS = part(5, 18, [
  '.eeeeeeeeeeeeeedd.',
  '.eeedeeeedeeededd.',
  '..eedeeeedeeeddd..',
  '...ddddddddddd....',
]);

export const BOB = Object.freeze({
  front: Object.freeze([CROWN, FULL_FRINGE, LOCKS]),
  side: Object.freeze([SIDE_CROWN, SIDE_FRINGE, SIDE_LOCKS]),
  back: Object.freeze([BACK_CROWN, BACK_LOCKS]),
});
