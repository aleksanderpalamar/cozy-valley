import { part } from '../pixelGrid.js';

export const HEAD = part(7, 10, [
  '..cccccccccc..',
  '.cccccccccccc.',
  '.cccccccccccc.',
  '.cccccccccccc.',
  '.cccccccccccc.',
  'cccccccccccccb',
  'cbccccccccccbb',
  'cccccccccccccb',
  '.cccccccccccc.',
  '.cccccccccccb.',
  '..cccccccccb..',
  '...bbbbbbbb...',
]);

export const NAPE = part(10, 20, [
  'cccccccb',
  '.bbbbbb.',
]);

export const HEAD_SIDE = part(8, 10, [
  '...cccccccccc.',
  '..ccccccccccc.',
  '.cccccccccccc.',
  '.cccccccccccc.',
  '.cccccccccccc.',
  '.cccccccccccc.',
  '.ccccccccccccc',
  '.ccccccccccccc',
  '.cccccccccccc.',
  '.cccccccccccc.',
  '..bbcccccccc..',
  '....bbbbbbb...',
]);

export const CHEEKS = part(8, 18, [
  'pp........pp',
]);

export const SIDE_CHEEK = part(15, 18, [
  'pp',
]);

export const SMILE = part(12, 19, [
  'r..r',
  '.rr.',
]);

export const SIDE_SMILE = part(18, 19, [
  'rr',
]);

export const OPEN_EYE = part(10, 15, [
  'gk',
  'kk',
  'kk',
]);

export const SHUT_EYE = part(10, 17, [
  'kk',
]);

export const DROWSY_EYES = part(9, 15, [
  '.cc....cc.',
  '.kk....kk.',
]);

export const CLOSED_EYES = part(9, 15, [
  '.cc....cc.',
  'kcck..kcck',
  '.kk....kk.',
]);

export const CHEWING_MOUTH = part(12, 19, [
  'crrc',
  'crrc',
]);

export const RESTING_MOUTH = part(12, 19, [
  'cccc',
  'crrc',
]);

export const CHEWING_SIDE_MOUTH = part(18, 19, [
  'rr',
  'rr',
]);
