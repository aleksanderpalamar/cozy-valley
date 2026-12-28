import { Direction } from '../../domain/direction.js';
import { FurnitureKind } from '../../domain/home/furnitureKinds.js';
import { bar, stand } from './furnitureFrame.js';

const { DOWN, RIGHT } = Direction;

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

export const ROOM_SHAPES = Object.freeze({
  [FurnitureKind.TABLE]: Object.freeze({ [RIGHT]: [stand(TABLE_SIDE)] }),
  [FurnitureKind.SIDE_TABLE]: Object.freeze({ [DOWN]: [stand(SIDE_TABLE)] }),
  [FurnitureKind.WARDROBE]: Object.freeze({ [DOWN]: [stand(WARDROBE)] }),
  [FurnitureKind.BASKET]: Object.freeze({ [DOWN]: [stand(BASKET)] }),
  [FurnitureKind.CLAY_FILTER]: Object.freeze({ [DOWN]: [stand(CLAY_FILTER)] }),
});
