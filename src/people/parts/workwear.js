import { part } from '../pixelGrid.js';

export const LASHES = part(9, 16, ['k........k']);
export const SIDE_LASH = part(16, 16, ['k']);

export const STURDY_BROWS = part(9, 14, ['eee....eee']);
export const STURDY_SIDE_BROW = part(16, 14, ['eee']);
export const CROOKED_SMILE = part(12, 19, ['...r', 'rrr.']);
export const JAW = part(8, 20, ['cccccccccccb', '.bbbbbbbbbb.']);
export const SIDE_JAW = part(10, 20, ['ccccccccccc', '..bbbbbbbb.']);

export const WORK_SHIRT = part(8, 22, [
  '..QQQQQQQQ..',
  '.SQQQQQQQQP.',
  'QSQQQQQQQQQP',
  'QSQQQQQQQQQP',
  'QSQQQQQQQQQP',
]);

export const OVERALLS = part(9, 22, [
  '.vu....ut.',
  '.vu....ut.',
  '.vuuuuuut.',
  '.vuzuuzut.',
  'vuuuuuuuut',
  'vuuuuuuuut',
  'vuut..vuut',
]);

export const OVERALLS_SIDE = part(9, 22, [
  '....uu....',
  '....uuu...',
  '....uuuuu.',
  '..vuuuuuut',
  'vuuuuuuuut',
  'vuuuuuuuut',
  '.vuut.uut.',
]);

export const OVERALLS_BACK = part(9, 22, [
  '.vu....ut.',
  '..vu..ut..',
  '...vuut...',
  '.vuuuuuut.',
  'vuuuuuuuut',
  'vuuuuuuuut',
  'vuut..vuut',
]);
