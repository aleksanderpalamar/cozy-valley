import { part } from '../pixelGrid.js';

export const SCARF = part(8, 22, [
  '.yzzzzzyyyy.',
  'yzzzzyyyyyyx',
  '.xxxxxxxxxx.',
]);

export const SCARF_END = part(16, 23, [
  'yyy',
  'zyx',
  'yyx',
  'yyx',
  'yxx',
]);

export const SCARF_KNOT = part(6, 23, [
  'yyy',
  'yyy',
  'xyx',
  'xy.',
]);

export const BLOWN_SCARF_KNOT = part(4, 23, [
  '.yyyy',
  'yyyyy',
  'xyx..',
]);
