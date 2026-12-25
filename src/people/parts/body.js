import { part } from '../pixelGrid.js';

export const FOOT = part(10, 26, [
  'ttt',
  'ttt',
  'ttt',
  'nmm',
  'mmm',
]);

export const RAISED_FOOT = part(10, 26, [
  'ttt',
  'ttt',
  'nmm',
  'mmm',
]);

export const SHIRT = part(9, 22, [
  '.uuuuuuuu.',
  'uvuuuuuuuu',
  'uvuuuuuuuu',
  'uvuuuuuuuu',
  'uvuuuuuuuu',
  'uvuuuuuuuu',
  'uvuuuuuuuu',
  '.tttttttt.',
]);

export const POCKET = part(11, 25, [
  'vvvvvv',
  'vzvvzv',
  'vvvvvv',
  'vvvvvv',
]);

export const HANDS_UP = part(7, 21, [
  '....kcccck....',
  '..kuuccccuuk..',
  '.vuuubbbbuutt.',
]);

export const HANDS_UP_SIDE = part(14, 21, [
  '....kcck',
  '.kkuucbk',
  'kuuuutk.',
  '.kkkkk..',
]);
