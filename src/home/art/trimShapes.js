import { Direction } from '../../domain/direction.js';
import { FurnitureKind } from '../../domain/home/furnitureKinds.js';
import { raster } from '../../lighthouse/art/raster.js';
import { FURNITURE_FRAME, stand } from './furnitureFrame.js';

const { DOWN, RIGHT } = Direction;
const PATCH = 7;
const PATCHES = Object.freeze(['c', 'p', 'u', 'y', 'l', 'i', 'v', 'f', 'x']);

const cover = (width, height, inkAt) =>
  raster(Math.round((FURNITURE_FRAME.width - width) / 2), FURNITURE_FRAME.height - 1 - height, width, height, inkAt);

const patchwork = (width, height) =>
  cover(width, height, (column, row) => {
    if (column === 0 || row === 0 || column === width - 1 || row === height - 1) return 'r';
    const [across, down] = [column - 1, row - 1];
    if (across % PATCH === 0 || down % PATCH === 0) return (across + down) % 2 === 0 ? 'w' : 'f';
    const patch = Math.floor(across / PATCH) * 2 + Math.floor(down / PATCH) * 5;
    const isDot = across % PATCH === 3 && down % PATCH === 3 && patch % 2 === 0;
    return isDot ? 'w' : PATCHES[patch % PATCHES.length];
  });

const straw = (width, height) =>
  cover(width, height, (column, row) => {
    const [along, across, length] = width > height ? [column, row, width] : [row, column, height];
    if (along < 2 || along >= length - 2) return across % 2 === 0 ? 'q' : null;
    if (along === 4 || along === length - 5) return 'c';
    return (Math.floor(along / 2) + across) % 3 === 0 ? 'j' : 'q';
  });

const WALL_SHELF = Object.freeze([
  '...rr.uu......ll..............',
  '...rryuu.v...lgll.......oo....',
  '...rryuuvv...glgl......oooo...',
  '...rryuuvv....xx.......oqoo...',
  '...rryuuvv...xxxx......oooo...',
  'qqqqqqqqqqqqqqqqqqqqqqqqqqqqqq',
  'bbbbbbbbbbbbbbbbbbbbbbbbbbbbbb',
  '..dd......................dd..',
  '..d........................d..',
]);

const PAINTING = Object.freeze([
  'jjjjjjjjjjjj',
  'jssssssssyyj',
  'jssswwsssyyj',
  'jsswwwwssssj',
  'jttssssssttj',
  'jtttttttttgj',
  'jllllllggggj',
  'jlluuuulgllj',
  'jluuuuuulllj',
  'jjjjjjjjjjjj',
]);

const EMBROIDERY = Object.freeze([
  'bbbbbbbbbbbb',
  '.wwwwwwwwww.',
  '.wrwwwwwwrw.',
  '.wwwwrrwwww.',
  '.wwwryyrwww.',
  '.wgwwrrwwgw.',
  '.wwggggggww.',
  '.wwwwggwwww.',
  '.wrwwwwwwrw.',
  '.wwwwwwwwww.',
  '.r.r.rr.r.r.',
]);

const TABLE_LAMP = Object.freeze([
  '..hh..',
  '.swws.',
  '.syys.',
  'swyyws',
  'swyows',
  '.soos.',
  '.oyyo.',
  'oyyooo',
  '.oooo.',
]);

const CLAY_VASE = Object.freeze([
  '.i...y..',
  'iri.yoy.',
  '.ig.gy.i',
  '..ggg.iri',
  '...gggi.',
  '..xxxx..',
  '.xxqxxo.',
  '.xxqxoo.',
  '..xxoo..',
]);

const CLAY_JUG = Object.freeze([
  '..xxxx..',
  '..oxxo..',
  '...xx...',
  '..xxxo..',
  '.xqxxxo.',
  'xxqxxxoo',
  'wwwwwwww',
  'xxxxxxoo',
  '.xxxxoo.',
]);

export const TRIM_SHAPES = Object.freeze({
  [FurnitureKind.PATCHWORK_RUG]: Object.freeze({ [DOWN]: [patchwork(44, 30)], [RIGHT]: [patchwork(30, 44)] }),
  [FurnitureKind.STRAW_MAT]: Object.freeze({ [DOWN]: [straw(30, 13)], [RIGHT]: [straw(13, 30)] }),
  [FurnitureKind.WALL_SHELF]: Object.freeze({ [DOWN]: [stand(WALL_SHELF)] }),
  [FurnitureKind.PAINTING]: Object.freeze({ [DOWN]: [stand(PAINTING)] }),
  [FurnitureKind.EMBROIDERY]: Object.freeze({ [DOWN]: [stand(EMBROIDERY)] }),
  [FurnitureKind.TABLE_LAMP]: Object.freeze({ [DOWN]: [stand(TABLE_LAMP)] }),
  [FurnitureKind.CLAY_VASE]: Object.freeze({ [DOWN]: [stand(CLAY_VASE)] }),
  [FurnitureKind.CLAY_JUG]: Object.freeze({ [DOWN]: [stand(CLAY_JUG)] }),
});
