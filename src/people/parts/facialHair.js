import { FacialHair } from '../../domain/protagonist/lookCatalog.js';
import { dye, part } from '../pixelGrid.js';
import {
  BEARD,
  BEARD_SIDE,
  LONG_MOUSTACHE,
  LONG_MOUSTACHE_SIDE,
  MOUSTACHE,
  MOUSTACHE_SIDE,
} from './faces.js';

const OWN_INKS = Object.freeze({ d: 'D', e: 'E', f: 'F' });

const SHORT_BEARD = part(8, 17, [
  'e..........e',
  'e...eeee...e',
  'ed.ee..ee.de',
  '.eede..edee.',
  '..eeeeeeee..',
]);

const SHORT_BEARD_SIDE = part(12, 16, [
  'e.........',
  'e.........',
  'ed....eee.',
  '.ed..ee...',
  '.eeedeeee.',
  '..eeeeee..',
]);

const grow = (front, side) =>
  Object.freeze({
    front: [dye(front, OWN_INKS)],
    side: [dye(side, OWN_INKS)],
    mouthInks: Object.freeze({ c: 'E' }),
  });

export const FACIAL_HAIR = Object.freeze({
  [FacialHair.NONE]: Object.freeze({ front: [], side: [], mouthInks: Object.freeze({}) }),
  [FacialHair.SHORT_BEARD]: grow(SHORT_BEARD, SHORT_BEARD_SIDE),
  [FacialHair.FULL_BEARD]: grow(BEARD, BEARD_SIDE),
  [FacialHair.MUSTACHE]: grow(MOUSTACHE, MOUSTACHE_SIDE),
  [FacialHair.LONG_MUSTACHE]: grow(LONG_MOUSTACHE, LONG_MOUSTACHE_SIDE),
});
