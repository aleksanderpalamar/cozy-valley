import { part } from '../../pixelGrid.js';
import { BACK_CROWN, CROWN, SIDE_CROWN } from './crown.js';
import { BACK_CUT, SIDE_CUT } from './short.js';

const SPIKES = part(5, 2, [
  '.......e....e.....',
  '...e...ee..ee..e..',
  '...ee..ffe.fee.ee.',
  '..eefe.effeefeeed.',
  '.eeeffeeeeeeeeeed.',
]);

const SPIKED_FRINGE = part(5, 12, [
  '.eeeeefeeeeefeeed.',
  '.eeed.eed.ed.eeed.',
  '.ed...d....d...ed.',
]);

export const SPIKY = Object.freeze({
  front: Object.freeze([CROWN, SPIKES, SPIKED_FRINGE]),
  side: Object.freeze([SIDE_CROWN, SPIKES, SIDE_CUT]),
  back: Object.freeze([BACK_CROWN, SPIKES, BACK_CUT]),
});
