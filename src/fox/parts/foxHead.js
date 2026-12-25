import { part } from '../pixelGrid.js';

export const EARS = part(6, 7, [
  '.c............b.',
  'ccc..........bbb',
  'cpcc........bbpb',
  'cppc........bppb',
  'cppcc......bbppb',
  'cpppcc....bbpppb',
  'c..............b',
]);

export const EARS_BACK = part(6, 7, [
  '.c............b.',
  'ccc..........bbb',
  'cccc........bbbb',
  'cccc........bbbb',
  'ccccc......bbbbb',
  'cccccc....bbbbbb',
  'c..............b',
]);

export const HEAD = part(6, 11, [
  '..ddddddddccc...',
  '.ddddddddddcccc.',
  '.ddddddddddcccc.',
  'cddddddddddccccc',
  'ccddddddddcccccb',
  'cccccccccccccccb',
  'cccccccccccccccb',
  'cccccccccccccccb',
  'cccccccccccccccb',
  '.cccccccccccccc.',
  '.cccccccccccccc.',
  '..bbbbbbbbbbbb..',
]);

export const NAPE = part(10, 20, [
  'bbbbbbbb',
]);

export const FACE = part(7, 16, [
  '.....ffff.....',
  '.....ffff.....',
  '...fffkkfff...',
  'ppffffffffffpp',
  '..fffaffafff..',
  '..ffffbbffff..',
  '...eeeeeeee...',
]);

export const FACE_SIDE = part(13, 18, [
  '...ffffffkk',
  'ppffffffff.',
  '..ffffffff.',
  '..fffffbbf.',
  '...eeeeef..',
]);

export const OPEN_EYE = part(9, 16, [
  'gk',
  'kk',
  'kk',
]);

export const SHUT_EYE = part(9, 18, [
  'kk',
]);

export const DROWSY_EYES = part(8, 16, [
  '.cc......cc.',
  'k..........k',
]);

export const CLOSED_EYES = part(8, 16, [
  '.cc......cc.',
  'kcck....kcck',
]);

export const MOUTH = part(13, 19, [
  'rr',
]);

export const WIDE_MOUTH = part(13, 19, [
  'rr',
  'rr',
]);

export const SIDE_MOUTH = part(19, 20, [
  'rr',
]);

export const LEAF = part(5, 1, [
  '............hhhhhh.',
  '.hhhhh.....hloooolh',
  'hlooooh....hlllllh.',
  '.hlllllh..hlljjllh.',
  '.hlljjllhhhjjlllh..',
  '..hllljjlilllhhh...',
  '...hhhlhhihhh......',
  '......h.hih........',
  '........hih........',
  '........hih........',
  '.........h.........',
]);

export const PORTRAIT = part(2, 0, [
  '.kk...........kk..',
  '.kck.........kkbk.',
  'kccck........kbbbk',
  'kcpcck......kbbpbk',
  'kcppckkkkkkkkbppbk',
  'kcpdddddddddccppbk',
  'kcddddddddddccccbk',
  'kcddddddddddccccbk',
  'kcddddddddddccccck',
  'kccddddddddcccccbk',
  'kcccgkcffffcgkccbk',
  'kccckkcffffckkccbk',
  'kccckkffkkffkkccbk',
  'kcppffffffffffppbk',
  '.kccfffaffafffcck.',
  '.kccffffbbffffcck.',
  '..kkkkkkkkkkkkkk..',
]);
