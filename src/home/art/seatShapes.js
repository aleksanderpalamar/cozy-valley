import { Direction } from '../../domain/direction.js';
import { FurnitureKind } from '../../domain/home/furnitureKinds.js';
import { bar, flip, stand } from './furnitureFrame.js';

const { DOWN, LEFT, RIGHT, UP } = Direction;

const CHAIR_SIDE = Object.freeze([
  'jj..........',
  'bb..........',
  'bb..........',
  'bd..........',
  'bb..........',
  'bb..........',
  'bd..........',
  'bbccccccccc.',
  'bbccccccccr.',
  'bdrrrrrrrrr.',
  'bdbbbbbbbbb.',
  'bd........bd',
  'bd........bd',
  'bdddddddddbd',
  'bd........bd',
  'bd........bd',
]);

const CHAIR_BACK = Object.freeze([
  'jjjjjjjjjjjj',
  'bbbbbbbbbbbb',
  'bbddddddddbb',
  'bbbbbbbbbbbb',
  'bbbbbbbbbbbb',
  'bbddddddddbb',
  'bbbbbbbbbbbb',
  'bbbbbbbbbbbb',
  'ddrrrrrrrrdd',
  'bbddddddddbb',
  'bb........bb',
  'bb........bb',
  'bb........bb',
  'dd........dd',
]);

const BENCH_FRONT = Object.freeze([
  ...bar('q', 30),
  ...bar('j', 30, 2),
  'jjjjjjdjjjjjjjjjjjjjjjdjjjjjjj',
  ...bar('j', 30),
  ...bar('b', 30, 2),
  ...bar('d', 30),
  '.bbd......................bbd.',
  '.bbd......................bbd.',
  '.bbddddddddddddddddddddddddbd.',
  '.bbd......................bbd.',
  '.bbd......................bbd.',
]);

const BENCH_SIDE = Object.freeze([
  ...bar('q', 12),
  ...bar('j', 12, 5),
  'jjdjjjjjjjjj',
  ...bar('j', 12, 8),
  'jjjjjjjjjdjj',
  ...bar('j', 12, 6),
  ...bar('b', 12, 2),
  ...bar('d', 12),
  'bbd......bbd',
  'bbd......bbd',
  'bbd......bbd',
]);

const ROCKER = Object.freeze([
  '.jj...........',
  '.bbj..........',
  '..bb..........',
  '..bdb.........',
  '..bbd.........',
  '...bb..jjjjj..',
  '...bd..bbbbbb.',
  '...bbb.....bb.',
  '...bbcccccccb.',
  '...bbcccccccr.',
  '....rrrrrrrrr.',
  '....bbbbbbbbb.',
  '....bd.....bd.',
  'b...bd.....bd.',
  'bb..bd.....bdb',
  '.bbbbbbbbbbbb.',
  '..dddddddddd..',
]);

const HAMMOCK = Object.freeze([
  'jj............................................jj',
  'bb............................................bb',
  'bbp..........................................pbb',
  'bbppp......................................pppbb',
  'bbwpwpp..................................ppwpwbb',
  'bbcwwpwwpp............................ppwwpwwcbb',
  'bbccwwwccwwpp......................ppwwccwwwccbb',
  'bb.ccwwwcccwwwwwpp............ppwwwwwcccwwwcc.bb',
  'bb..cuuwwwccccwwwwwwwwwwwwwwwwwwwwccccwwwuuc..bb',
  'bb...cuuuwwwwcccccccccccccccccccccccwwwuuuc...bb',
  'bb....wcuuuuwwwwwwwwwwwwwwwwwwwwwwwwuuuucw....bb',
  'bb....w.wccuuuuuuuuuuuuuuuuuuuuuuuuuccw.w.....bb',
  'bb......w.wwcccccccccccccccccccccccww.w.......bb',
  'bb........w.w.wwwwwwwwwwwwwwwwwww.w.w.........bb',
  'bb..............w.w.w.w.w.w.w.w.w.............bb',
  'bb............................................bb',
  'bd............................................bd',
  'bd............................................bd',
  'bdddddddddddddddddddddddddddddddddddddddddddddbd',
  'dd............................................dd',
]);

const ROCKER_FRONT = Object.freeze([
  '.jjjjjjjjjj.',
  'bbbbbbbbbbbb',
  'bdbdbbddbbdb',
  'bdbdbbddbbdb',
  'bdbdbbddbbdb',
  'bdbdbbddbbdb',
  'jj........jj',
  'bbccccccccbb',
  'bbccccccccbb',
  'bbrrrrrrrrbb',
  'bbbbbbbbbbbb',
  'bd........bd',
  'bd........bd',
  'bbddddddddbb',
  'dd........dd',
  'dd........dd',
]);

const ROCKER_BACK = Object.freeze([
  ...ROCKER_FRONT.slice(0, 6),
  ...Array(3).fill('bdbdbbddbbdb'),
  'bbbbbbbbbbbb',
  'bbddddddddbb',
  ...ROCKER_FRONT.slice(11),
]);

const HAMMOCK_END = Object.freeze([
  'jjjjjjjjjjjjjj',
  'bbbbbbbbbbbbbb',
  '......bb......',
  '.....p..p.....',
  '....p.pp.p....',
  '...pwwppwwp...',
  '..wcwuwwuwcw..',
  ...Array(5).fill('.wccwuwwuwccw.'),
  ...Array(16).fill('wwccwuwwuwccww'),
  ...Array(5).fill('.wccwuwwuwccw.'),
  '..wcwuwwuwcw..',
  '...pwwppwwp...',
  '....p.pp.p....',
  '.....p..p.....',
  'jjjjjjbbjjjjjj',
  'bbbbbbbbbbbbbb',
  'dddddddddddddd',
  'bb..........bb',
  'bb..........bb',
  'bd..........bd',
  'bd..........bd',
  'bd..........bd',
  'dd..........dd',
]);

export const SEAT_SHAPES = Object.freeze({
  [FurnitureKind.CHAIR]: Object.freeze({
    [RIGHT]: [stand(CHAIR_SIDE)],
    [LEFT]: [stand(flip(CHAIR_SIDE))],
    [UP]: [stand(CHAIR_BACK)],
  }),
  [FurnitureKind.BENCH]: Object.freeze({ [DOWN]: [stand(BENCH_FRONT)], [RIGHT]: [stand(BENCH_SIDE)] }),
  [FurnitureKind.ROCKING_CHAIR]: Object.freeze({
    [RIGHT]: [stand(ROCKER)],
    [LEFT]: [stand(flip(ROCKER))],
    [DOWN]: [stand(ROCKER_FRONT)],
    [UP]: [stand(ROCKER_BACK)],
  }),
  [FurnitureKind.HAMMOCK]: Object.freeze({ [DOWN]: [stand(HAMMOCK)], [RIGHT]: [stand(HAMMOCK_END)] }),
});
