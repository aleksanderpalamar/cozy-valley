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

export const LEFT_ARM = part(7, 24, [
  'cc',
  'cc',
  'cc',
  'fc',
]);

export const RIGHT_ARM = part(19, 24, [
  'bb',
  'bb',
  'bb',
  'fb',
]);

export const LEFT_ARM_BACK = part(7, 24, [
  'cc',
  'cc',
  'cc',
  'cc',
]);

export const RIGHT_ARM_BACK = part(19, 24, [
  'bb',
  'bb',
  'bb',
  'bb',
]);

export const SIDE_ARM = part(13, 25, [
  'ccc',
  'ccc',
  'ccc',
  'cff',
]);

export const TAIL_BACK = part(10, 23, [
  '..cccb..',
  '.cccccb.',
  'ccccccc.',
  'cccccccb',
  'ccffffcb',
  'bffffffb',
  '.ffffff.',
  '.ffffff.',
  '..ffff..',
]);

export const TAIL_SIDE = part(2, 20, [
  '.fff.....',
  'fffffc...',
  'fffffccb.',
  'fffffccc.',
  'cfffccccb',
  'ccccccccb',
  'bccccccbb',
  '.bccccbb.',
  '.bbbbbbb.',
  '...bbb...',
]);

export const SCARF = part(8, 23, [
  'yzzzzzzyyyyy',
  'xxxxxxxxxxxx',
]);

export const SCARF_END = part(16, 24, [
  'yyy',
  'yyx',
  'yyx',
  'yyx',
  'yyx',
]);

export const SCARF_KNOT = part(5, 23, [
  '.yyy',
  '.yyy',
  'xyyy',
]);

export const BLOWN_SCARF_KNOT = part(5, 23, [
  'yyyy',
  'yyyy',
  'xyyy',
]);

export const PAWS_UP = part(8, 18, [
  'pp........pp',
  'pp........pp',
  '............',
  '............',
  '.kcff..ffck.',
  '.kccc..ccck.',
  '.kccc..ccck.',
]);

export const PAWS_UP_SIDE = part(13, 18, [
  'pp........',
  'pp........',
  '..........',
  '..........',
  '....cccffk',
  '....cccffk',
  '....kkkk..',
]);
