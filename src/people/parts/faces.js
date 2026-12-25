import { part } from '../pixelGrid.js';

export const GLASSES = part(8, 14, [
  '.GGGG..GGGG.',
  '.G..GGGG..G.',
  '.G..G..G..G.',
  '.G..G..G..G.',
  '.GGGG..GGGG.',
]);

export const GLASSES_SIDE = part(11, 14, [
  '.....GGGG',
  '.....G..G',
  'GGGGGG..G',
  '.....G..G',
  '.....GGGG',
]);

export const SMOKED_GLASSES = part(8, 15, [
  '.KLKK..KLKK.',
  'KKLKKKKKLKKK',
  '.KKKK..KKKK.',
]);

export const SMOKED_GLASSES_SIDE = part(11, 15, [
  '.....KLKK',
  'KKKKKKLKK',
  '.....KKKK',
]);

export const BROWS = part(9, 13, [
  '.ee....ee.',
]);

export const FRECKLES = part(9, 18, [
  'a........a',
  '.a......a.',
]);

export const WRINKLES = part(8, 17, [
  'b..........b',
]);

export const MOUSTACHE = part(9, 18, [
  '..deeeed..',
  '.deeeeeed.',
  '.dd.rr.dd.',
]);

export const MOUSTACHE_SIDE = part(16, 18, [
  '..eee',
  '.eeee',
  'ed.rr',
]);

export const BEARD = part(8, 17, [
  'e..........e',
  'ef.eeeeee.fe',
  'efeeerreeefe',
  'eefeeeeeefed',
  '.eefeeeefed.',
  '...eeeeed...',
]);

export const BEARD_SIDE = part(12, 16, [
  'ee........',
  'eee.......',
  'eefe..eee.',
  'eeffeeerr.',
  '.eeefeeee.',
  '..eeeffee.',
  '....eeee..',
]);

export const LONG_MOUSTACHE = part(9, 18, [
  '..eeeeee..',
  '.eefeefee.',
  '.ee.rr.ee.',
  '.dd....dd.',
]);

export const LONG_MOUSTACHE_SIDE = part(16, 18, [
  '..eee',
  '.eefe',
  'eed..',
  'dd...',
]);

export const GRIN = part(11, 19, [
  'rAArAr',
  '.rrrr.',
]);

export const GRIN_SIDE = part(17, 19, [
  'rAr',
  '.r.',
]);
