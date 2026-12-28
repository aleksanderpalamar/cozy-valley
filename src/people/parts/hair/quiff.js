import { part } from '../../pixelGrid.js';
import { BACK_CROWN, SIDE_CROWN } from './crown.js';
import { BACK_CUT, SIDE_CUT } from './short.js';

const WAVE = part(6, 2, [
  '.........eeee...',
  '......eeefffee..',
  '...eeefffffffed.',
  '..eefffdfffdeed.',
  '..eeffdffffdeed.',
  '..effdeffedeeed.',
  '..eedeefedeeeed.',
  '.dedeeedeeeeedd.',
  '.ddeeedeeeeeddd.',
  '.dddeddeededddd.',
  '.dd...........d.',
  '.dd..........dd.',
  '..d..........d..',
]);

const SIDE_WAVE = part(8, 2, [
  '.......eeeee..',
  '....eeeffffee.',
  '..eeefffffffee',
  '.eefffffffeeed',
  '..........eeed',
  '...........ed.',
]);

const BACK_WAVE = part(8, 4, [
  '..eeeeeeee..',
  '.eeefffeeed.',
]);

export const QUIFF = Object.freeze({
  front: Object.freeze([WAVE]),
  side: Object.freeze([SIDE_CROWN, SIDE_CUT, SIDE_WAVE]),
  back: Object.freeze([BACK_WAVE, BACK_CROWN, BACK_CUT]),
});
