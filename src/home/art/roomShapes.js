import { Direction } from '../../domain/direction.js';
import { FurnitureKind } from '../../domain/home/furnitureKinds.js';
import { planks } from './planks.js';
import { bar, flip, stand } from './furnitureFrame.js';

const { DOWN, LEFT, RIGHT, UP } = Direction;

const TABLE_SIDE = Object.freeze([
  ...bar('q', 14),
  ...bar('j', 14, 3),
  'jjppppppppppjj',
  'jjxxxxxxxxxxjj',
  ...Array(5).fill('jjxxxxxxxxxxjj'),
  'jjxxxxwwxxxxjj',
  'jjxxxwggwxxxjj',
  'jjxxxxwwxxxxjj',
  ...Array(5).fill('jjxxxxxxxxxxjj'),
  'jjccccccccccjj',
  'jjppppppppppjj',
  ...bar('j', 14, 3),
  ...bar('b', 14, 3),
  ...bar('d', 14),
  '.bbd......bbd.',
  '.bbd......bbd.',
  '.bbd......bbd.',
  '.bbd......bbd.',
]);

const SIDE_TABLE = Object.freeze([
  ...bar('q', 14),
  ...bar('j', 14, 5),
  ...bar('b', 14),
  'bbbbbbjjbbbbbb',
  ...bar('b', 14),
  ...bar('d', 14),
  '.bbd......bbd.',
  '.bbd......bbd.',
  '.bbddddddddbd.',
  '.bbd......bbd.',
]);

const SIDE_TABLE_BACK = Object.freeze(SIDE_TABLE.map((row) => (row.includes('jj') && row.includes('b') ? bar('b', 14)[0] : row)));

const DOOR = 'bjjjjjjjjjjjjb';
const PANEL = 'bjbbbbbbbbbbjb';
const doors = (row, middle = 'kk') => `b${row}${middle}${row}b`;

const WARDROBE = Object.freeze([
  '..qqqqqqqqqqqqqqqqqqqqqqqqqqqq..',
  '.qqjjjjjjjjjjccccccjjjjjjjjjjqq.',
  'qqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqq',
  ...bar('b', 32),
  ...bar('d', 32),
  doors(DOOR),
  ...Array(13).fill(doors(PANEL)),
  doors(DOOR),
  doors('bbbbbbbbbbbbyb', 'kk'),
  doors('bbbbbbbbbbbbyb', 'kk'),
  doors(DOOR),
  ...Array(11).fill(doors(PANEL)),
  doors(DOOR),
  ...bar('d', 32),
  ...bar('b', 32, 2),
  'dddd........................dddd',
  'dddd........................dddd',
]);

const WARDROBE_BACK = Object.freeze([
  ...WARDROBE.slice(0, 5),
  ...planks(32, 32),
  ...WARDROBE.slice(-5),
]);

const WARDROBE_SIDE = Object.freeze([
  ...bar('q', 15, 2),
  ...bar('j', 15, 14),
  ...bar('q', 15),
  ...bar('b', 15),
  ...bar('d', 15),
  'bbbbbbbbbbbbbd.',
  'bbjjjjjjjjjbbd.',
  ...Array(12).fill('bbjbbbbbbbjbbd.'),
  'bbjjjjjjjjjbbd.',
  'bbbbbbbbbbbbbdy',
  'bbbbbbbbbbbbbdy',
  'bbjjjjjjjjjbbd.',
  ...Array(11).fill('bbjbbbbbbbjbbd.'),
  'bbjjjjjjjjjbbd.',
  ...bar('d', 15),
  ...bar('b', 15, 2),
  'dddd.......dddd',
  'dddd.......dddd',
]);

const BASKET = Object.freeze([
  '...ffffffff...',
  '.ffppwwwwppff.',
  'fjffffffffffjf',
  'jfjfjfjfjfjfjf',
  'fjfjfjfjfjfjfj',
  'jbjbjbjbjbjbjb',
  '.jfjfjfjfjfjf.',
  '.fjfjfjfjfjfj.',
  '.jbjbjbjbjbjb.',
  '..jfjfjfjfjf..',
]);

const CLAY_FILTER = Object.freeze([
  '.....xx.....',
  '..xxxxxxxx..',
  '.xxxxxxxxxx.',
  'oxqxxxxxxxoo',
  'oxqxxxxxxxoo',
  'oxxxxxxxxxoo',
  'dddddddddddd',
  'oxqxxxxxxxoo',
  'oxqxxxxxxxoo',
  'oxxxxxxxxxoo',
  'oxxxxxaaxxoo',
  '.oxxxxahxoo.',
  '.oooooooooo.',
  'jjjjjjjjjjjj',
  'bbbbbbbbbbbb',
  '.bd......bd.',
  '.bd......bd.',
  '.bddddddddd.',
  '.bd......bd.',
  '.bd......bd.',
]);

const FILTER_BACK = Object.freeze(CLAY_FILTER.map((row) => row.replace('aa', 'xx').replace('ah', 'xx').replaceAll('q', 'x')));
const FILTER_SIDE = Object.freeze(
  FILTER_BACK.map((row, line) => `${row}${{ 10: 'aa', 11: '.a' }[line] ?? '..'}`),
);

export const ROOM_SHAPES = Object.freeze({
  [FurnitureKind.TABLE]: Object.freeze({ [RIGHT]: [stand(TABLE_SIDE)] }),
  [FurnitureKind.SIDE_TABLE]: Object.freeze({ [DOWN]: [stand(SIDE_TABLE)], [UP]: [stand(SIDE_TABLE_BACK)] }),
  [FurnitureKind.WARDROBE]: Object.freeze({
    [DOWN]: [stand(WARDROBE)],
    [UP]: [stand(WARDROBE_BACK)],
    [RIGHT]: [stand(WARDROBE_SIDE, { x: 1 })],
    [LEFT]: [stand(flip(WARDROBE_SIDE), { x: -1 })],
  }),
  [FurnitureKind.BASKET]: Object.freeze({ [DOWN]: [stand(BASKET)] }),
  [FurnitureKind.CLAY_FILTER]: Object.freeze({
    [DOWN]: [stand(CLAY_FILTER)],
    [UP]: [stand(FILTER_BACK)],
    [RIGHT]: [stand(FILTER_SIDE, { x: 1 })],
    [LEFT]: [stand(flip(FILTER_SIDE), { x: -1 })],
  }),
});
