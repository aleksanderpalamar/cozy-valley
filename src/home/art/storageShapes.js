import { Direction } from '../../domain/direction.js';
import { FurnitureKind, HeirloomKind } from '../../domain/home/furnitureKinds.js';
import { bar, flip, stand } from './furnitureFrame.js';
import { planks } from './planks.js';

const { LEFT, RIGHT, UP } = Direction;

const turned = (side, back, onTop = { side: [], back: [] }) =>
  Object.freeze({
    [UP]: [stand(back), ...onTop.back],
    [RIGHT]: [stand(side, { x: 1 }), ...onTop.side],
    [LEFT]: [stand(flip(side), { x: -1 }), ...onTop.side],
  });

const POT = Object.freeze([
  'xxxxxxxxxxx',
  '.RRRRRRRRR.',
  '.RRRRRRRRR.',
  '.RRRRRRRRR.',
  '.RRRRRRRRR.',
  '.RRRRRRRRR.',
  '..RRRRRRR..',
]);

const CHIMNEY = Object.freeze(Array(12).fill('DCCCC'));

const PLANT = Object.freeze([
  '.liilGGlpil',
  '.llllllGiil',
  '..llllGGGG.',
  '...lllGGGG.',
  '.xxllxGGxx.',
  '.xxxxxxxxx.',
  '..ccccccR..',
  '..ccccccR..',
  '..ccccccR..',
]);

const FRAME_BACK = Object.freeze(['bbbbbbb', ...Array(5).fill('bjjdjjb'), 'bbbbbbb']);
const FRAME_SIDE = Object.freeze(Array(8).fill('yo'));

const CHEST_SIDE = Object.freeze([
  ...bar('q', 15),
  ...Array(4).fill('bbybbbbbbbybbb.'),
  'bbybbbbbbbybbbY',
  'kkykkkkkkkykkkY',
  'ddydddddddydddY',
  'ddydddddddyddd.',
  'ddyddbbbddyddd.',
  ...Array(5).fill('ddydddddddyddd.'),
]);

const CHEST_BACK = Object.freeze([
  'qqyqqqqqqqqqyqqq',
  ...Array(5).fill('bbybbbbbbbbbybbb'),
  'kkykkkkkkkkkykkk',
  ...Array(8).fill('ddydddddddddyddd'),
]);

const SHELF_SIDE = Object.freeze([
  ...bar('q', 15, 2),
  ...bar('j', 15, 15),
  ...bar('q', 15),
  ...bar('d', 15),
  ...['c', 'u', 'v'].flatMap((ink) => [
    ...Array(3).fill('bbbbbbbbbbbbbd.'),
    ...Array(6).fill(`bbbbbbbbbbbbbd${ink}`),
    'bbbbbbbbbbbbbbj',
  ]),
  ...bar('b', 15),
  ...bar('d', 15),
]);

const SHELF_BACK = Object.freeze([...bar('q', 32), ...bar('j', 32, 2), ...planks(32, 35)]);

const STOVE_SIDE = Object.freeze([
  ...bar('E', 15),
  ...Array(3).fill('DDDDDDDDDDDDDDD'),
  'DDDAAAAAAAADDDD',
  'DDAAAAAAAAAADDD',
  'DDDAAAAAAAADDDD',
  ...Array(5).fill('DDDDDDDDDDDDDDD'),
  'DDDAAAAAAAADDDD',
  'DDAAAAAAAAAADDD',
  'DDDAAAAAAAADDDD',
  ...Array(3).fill('DDDDDDDDDDDDDDD'),
  ...bar('B', 15, 3).map((row) => `${row.slice(1)}.`),
  ...Array(2).fill('BBBBBBBBBBBBBBE'),
  ...Array(12).fill('BBBBBBBBBBBBBB.'),
  ...Array(2).fill('AAAAAAAAAAAAAA.'),
]);

const STOVE_BACK = Object.freeze([
  ...bar('E', 30),
  ...bar('D', 30, 6),
  ...bar('B', 30, 2),
  `BBB${'C'.repeat(24)}BBB`,
  ...Array(3).fill(`BBB${'A'.repeat(24)}BBB`),
  ...bar('B', 30, 2),
  ...Array(3).fill(`BBB${'A'.repeat(24)}BBB`),
  ...bar('B', 30, 3),
  ...bar('A', 30, 2),
]);

const DRESSER_SIDE = Object.freeze([
  ...bar('q', 15, 2),
  ...bar('j', 15, 16),
  ...bar('z', 15),
  'dddddddddddddd.',
  ...Array(3).fill('ddbbbbbbbbbbdd.'),
  ...Array(2).fill('ddbbbbbbbbbbddY'),
  ...Array(4).fill('ddbbbbbbbbbbdd.'),
  ...Array(2).fill('ddbbbbbbbbbbddY'),
  ...Array(3).fill('ddbbbbbbbbbbdd.'),
  ...Array(2).fill('dddddddddddddd.'),
]);

const DRESSER_BACK = Object.freeze([
  ...bar('q', 32),
  ...bar('j', 32, 4),
  ...bar('z', 32),
  ...planks(32, 17),
]);

export const STORAGE_SHAPES = Object.freeze({
  [FurnitureKind.CHEST]: turned(CHEST_SIDE, CHEST_BACK),
  [FurnitureKind.BOOKSHELF]: turned(SHELF_SIDE, SHELF_BACK),
  [HeirloomKind.STOVE]: turned(STOVE_SIDE, STOVE_BACK, {
    side: [stand(CHIMNEY, { up: 34 }), stand(POT, { up: 20 })],
    back: [stand(CHIMNEY, { x: -9, up: 18 }), stand(POT, { x: 8, up: 17 })],
  }),
  [HeirloomKind.DRESSER]: turned(DRESSER_SIDE, DRESSER_BACK, {
    side: [stand(PLANT, { up: 30 }), stand(FRAME_SIDE, { up: 19 })],
    back: [stand(PLANT, { x: 8, up: 20 }), stand(FRAME_BACK, { x: -8, up: 20 })],
  }),
});
