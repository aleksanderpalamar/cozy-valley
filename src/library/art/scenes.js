import { compose } from '../../people/pixelGrid.js';
import { block, lineUp, put } from './brushes.js';
import * as farm from './farmSprites.js';
import * as nature from './natureSprites.js';
import { SceneId } from './sceneIds.js';
import * as thing from './thingSprites.js';

export const SCENE_SIZE = Object.freeze({ width: 96, height: 48 });

const { width: W, height: H } = SCENE_SIZE;
const HORIZON = 30;

const TABLE_EDGE = 23;
const GARDEN_CELL = Object.freeze({ width: 12, height: 9 });

const land = (sky, ground, shade, horizon = HORIZON) => [
  block(0, 0, W, horizon, sky),
  block(0, horizon, W, H - horizon, ground),
  block(0, horizon, W, 1, shade),
];
const ripples = (ink) =>
  [[8, 28], [40, 32], [70, 27], [20, 40], [56, 43], [82, 38]].map(([x, y]) => block(x, y, 8, 1, ink));
const water = (sky, body, ripple) => [
  block(0, 0, W, 20, sky),
  block(0, 20, W, H - 20, body),
  ...ripples(ripple),
];
const drops = (ink) =>
  Array.from({ length: 22 }, (_, index) => block((index * 17) % W, (index * 11) % 40, 1, 3, ink));
const stars = Array.from({ length: 9 }, (_, index) => block((index * 23 + 5) % W, (index * 7) % 17, 1, 1, 'w'));

const MEADOW = land('s', 'l', 'g');
const FIELD = land('s', 'g', 't');
const TABLE_TOP = land('p', 'b', 'd', TABLE_EDGE);
const SNOW = land('h', 'w', 'a');
const NIGHT = [...land('m', 't', 'n'), ...stars];
const LAKE = water('s', 'u', 's');
const NIGHT_LAKE = [...water('m', 'n', 'u'), ...stars];
const GREY_LAKE = [...water('h', 'u', 's'), ...drops('n')];
const PAGE = [block(0, 0, W, H, 'p')];

const fencedCell = (index) => {
  const [column, row] = [index % 6, Math.floor(index / 6)];
  const [x, y] = [12 + column * GARDEN_CELL.width, 1 + row * GARDEN_CELL.height];
  const isEdge = column === 0 || column === 5 || row === 0 || row === 4;
  if (!isEdge) return [put(farm.BED, x + 1, y + 1)];
  const isGate = column === 2 && row === 4;
  return [block(x + 1, y + 1, 10, 7, 'k'), block(x + 2, y + 2, 8, 5, isGate ? 'y' : 'b')];
};
const fencedGarden = Array.from({ length: 30 }, (_, index) => fencedCell(index)).flat();

const SCENES = Object.freeze({
  [SceneId.ROD]: () => [...LAKE, put(thing.ROD, 10, 10), block(31, 11, 1, 24, 'w'), put(thing.FLOAT, 28, 33), put(nature.CLOUD, 62, 5)],
  [SceneId.WATERS]: () => [...LAKE, put(nature.TREE, 6, 8), put(nature.TREE, 22, 9), put(nature.FISH, 40, 31), put(nature.GOLD_FISH, 70, 24), put(nature.SUN, 76, 4)],
  [SceneId.BITE]: () => [...LAKE, block(47, 0, 1, 26, 'w'), put(thing.FLOAT, 44, 26), block(56, 7, 3, 8, 'r'), block(56, 17, 3, 3, 'r'), put(nature.FISH, 52, 36), block(34, 32, 27, 1, 'w')],
  [SceneId.REEL]: () => [...LAKE, block(17, 8, 62, 9, 'k'), block(19, 10, 58, 5, 'p'), block(40, 10, 18, 5, 'l'), block(48, 7, 2, 11, 'r'), put(nature.FISH, 40, 30)],
  [SceneId.NIGHT_FISH]: () => [...NIGHT_LAKE, put(nature.MOON, 74, 4), put(nature.GOLD_FISH, 18, 28), put(nature.FISH, 56, 34)],
  [SceneId.WINTER_LAKE]: () => [...water('h', 'u', 'w'), put(nature.BARE_TREE, 8, 8), put(nature.FLAKE, 34, 4), put(nature.FLAKE, 52, 10), put(nature.FLAKE, 76, 5), put(nature.FISH, 46, 32)],
  [SceneId.RAIN_LAKE]: () => [...GREY_LAKE, put(nature.CLOUD, 10, 2), put(nature.CLOUD, 38, 5), put(nature.CLOUD, 68, 2), put(nature.FISH, 40, 32)],
  [SceneId.MATERIALS]: () => [...TABLE_TOP, put(thing.LOG, 4, 24), put(thing.PLANKS, 22, 25), put(thing.BRICKS, 46, 26), put(thing.ROPE, 66, 24), ...lineUp(['ka', 'ka', 'ka', '.k'], { x: 83, y: 27, columns: 3, stepX: 4 })],
  [SceneId.HAMMER]: () => [...MEADOW, put(thing.PLANKS, 14, 32), put(thing.HAMMER, 38, 22), put(farm.CHEST, 60, 26), put(nature.SUN, 78, 4)],
  [SceneId.FENCE]: () => [...MEADOW, ...lineUp(farm.FENCE_POST, { x: 6, y: 25, columns: 8, stepX: 10 }), put(nature.TREE, 14, 12), put(nature.CLOUD, 58, 5)],
  [SceneId.GATE]: () => [...MEADOW, ...lineUp(farm.FENCE_POST, { x: 2, y: 25, columns: 4, stepX: 10 }), put(farm.GATE, 42, 26), ...lineUp(farm.FENCE_POST, { x: 56, y: 25, columns: 4, stepX: 10 }), put(nature.SUN, 78, 4)],
  [SceneId.CHEST]: () => [...TABLE_TOP, put(farm.CHEST, 40, 24), put(nature.PUMPKIN, 16, 27), put(thing.ROPE, 66, 27)],
  [SceneId.SHED]: () => [...MEADOW, put(farm.SHED, 34, 20), put(nature.TREE, 10, 21), put(nature.TREE, 74, 22), put(nature.CLOUD, 6, 4)],
  [SceneId.COOP]: () => [...MEADOW, put(farm.COOP, 32, 20), put(nature.HEN, 62, 28), put(nature.HEN, 10, 32), put(nature.SUN, 78, 4)],
  [SceneId.HENS]: () => [...MEADOW, put(nature.HEN, 18, 26), put(nature.HEN, 42, 31), put(nature.HEN, 66, 25), ...lineUp(['y'], { x: 34, y: 43, columns: 6, stepX: 5 })],
  [SceneId.SOIL]: () => [...FIELD, ...lineUp(farm.BED, { x: 14, y: 32, columns: 4, stepX: 10 }), put(thing.HOE, 62, 28), put(nature.CLOUD, 20, 6)],
  [SceneId.WATERING]: () => [...FIELD, put(thing.CAN, 50, 16), ...[0, 1, 2, 3].map((drop) => block(48 - drop * 2, 24 + drop * 2, 1, 2, 'u')), ...lineUp(farm.WET_BED, { x: 18, y: 35, columns: 4, stepX: 10 }), ...lineUp(nature.SPROUT, { x: 21, y: 33, columns: 4, stepX: 10 })],
  [SceneId.GROWTH]: () => [...FIELD, ...lineUp(farm.WET_BED, { x: 8, y: 37, columns: 4, stepX: 22 }), put(nature.SPROUT, 11, 35), put(nature.SEEDLING, 32, 33), put(nature.RADISH_PLANT, 53, 30), put(nature.PUMPKIN, 73, 32), put(nature.SUN, 6, 4)],
  [SceneId.HARVEST]: () => [...FIELD, ...lineUp(nature.RADISH_PLANT, { x: 10, y: 31, columns: 4, stepX: 11 }), put(nature.PUMPKIN, 60, 32), put(nature.PUMPKIN, 74, 35), put(nature.SUN, 74, 4)],
  [SceneId.FOUR_TREES]: () => [block(0, 0, 24, H, 'i'), block(24, 0, 24, H, 's'), block(48, 0, 24, H, 'y'), block(72, 0, 24, H, 'h'), block(0, 36, 48, 12, 'l'), block(48, 36, 24, 12, 'b'), block(72, 36, 24, 12, 'w'), put(nature.TREE, 5, 26), put(nature.TREE, 29, 26), put(nature.BARE_TREE, 53, 26), put(nature.BARE_TREE, 77, 26), put(nature.FLOWER, 9, 8), put(nature.SUN, 31, 6), put(nature.LEAF, 57, 9), put(nature.FLAKE, 81, 8)],
  [SceneId.SPRING]: () => [...MEADOW, put(nature.TREE, 10, 21), ...lineUp(nature.FLOWER, { x: 32, y: 32, columns: 5, stepX: 11 }), put(nature.CLOUD, 58, 6)],
  [SceneId.SUMMER]: () => [...MEADOW, put(nature.SUN, 66, 5), put(nature.TREE, 14, 22), put(farm.BENCH, 36, 30), put(nature.TREE, 74, 24)],
  [SceneId.AUTUMN]: () => [...land('p', 'b', 'd'), put(nature.BARE_TREE, 14, 21), put(nature.BARE_TREE, 70, 20), put(nature.LEAF, 34, 10), put(nature.LEAF, 50, 18), put(nature.LEAF, 42, 34), put(nature.LEAF, 60, 38)],
  [SceneId.WINTER]: () => [...SNOW, put(nature.BARE_TREE, 12, 22), put(nature.BARE_TREE, 72, 23), ...[[32, 5], [46, 14], [60, 4], [80, 9], [38, 24]].map(([x, y]) => put(nature.FLAKE, x, y))],
  [SceneId.SKY]: () => [...MEADOW, put(nature.SUN, 12, 7), put(nature.CLOUD, 34, 6), put(nature.CLOUD, 62, 12), ...[64, 68, 72, 76].map((x) => block(x, 22, 1, 4, 'u')), put(nature.TREE, 10, 24)],
  [SceneId.TOOLS]: () => [...TABLE_TOP, put(thing.HAMMER, 12, 20), put(thing.HOE, 32, 23), put(thing.CAN, 48, 24), put(thing.ROD, 68, 21)],
  [SceneId.MEAL]: () => [...TABLE_TOP, put(thing.POT, 42, 23), put(thing.CUP, 22, 26), put(thing.CUP, 64, 26)],
  [SceneId.NIGHT_REST]: () => [block(0, 0, W, 34, 'v'), block(0, 34, W, 14, 'd'), block(60, 5, 20, 16, 'd'), block(62, 7, 16, 12, 'm'), put(nature.MOON, 65, 8), put(thing.BED_AND_QUILT, 16, 28), put(farm.LANTERN, 46, 24)],
  [SceneId.ROWS]: () => [...PAGE, block(0, 0, W, H, 'l'), ...lineUp(farm.BED, { x: 24, y: 5, columns: 4, lines: 3, stepX: 12, stepY: 13 }), ...lineUp(nature.SPROUT, { x: 27, y: 4, columns: 4, lines: 3, stepX: 12, stepY: 13 })],
  [SceneId.FENCED_ROWS]: () => [block(0, 0, W, H, 'l'), ...fencedGarden],
  [SceneId.COINS]: () => [...TABLE_TOP, ...lineUp(thing.COIN, { x: 16, y: 27, columns: 3, lines: 2, stepX: 8, stepY: 8 }), ...lineUp(thing.COIN, { x: 50, y: 27, columns: 2, lines: 2, stepX: 8, stepY: 8 }), put(thing.COIN, 78, 31)],
  [SceneId.PLANKS]: () => [...PAGE, put(thing.LOG, 14, 20), block(38, 23, 12, 2, 'k'), block(46, 21, 2, 6, 'k'), block(48, 22, 2, 4, 'k'), block(50, 23, 1, 2, 'k'), put(thing.PLANKS, 58, 11), put(thing.PLANKS, 58, 27)],
  [SceneId.CLOCK]: () => [...PAGE, put(thing.CLOCK, 41, 17), put(nature.SUN, 16, 18), put(nature.MOON, 70, 19)],
  [SceneId.HOURGLASS]: () => [...TABLE_TOP, put(thing.HOURGLASS, 42, 20), put(thing.OPEN_BOOK, 64, 28), put(thing.CUP, 18, 27)],
  [SceneId.BENCH]: () => [...MEADOW, put(nature.TREE, 14, 20), put(farm.BENCH, 38, 28), put(nature.SUN, 74, 5)],
  [SceneId.TWO_CUPS]: () => [...TABLE_TOP, put(thing.CUP, 28, 26), put(thing.CUP, 56, 26), put(nature.FLOWER, 44, 22)],
  [SceneId.LETTER]: () => [...TABLE_TOP, put(thing.LETTER, 38, 26), put(farm.LANTERN, 68, 24)],
  [SceneId.FOUNTAIN]: () => [...MEADOW, put(farm.FOUNTAIN, 39, 24), put(nature.TREE, 10, 20), put(nature.TREE, 74, 20), put(nature.CLOUD, 38, 4)],
  [SceneId.LANTERN]: () => [...NIGHT, put(farm.LANTERN, 43, 24), put(nature.MOON, 74, 5), block(38, 34, 20, 1, 'y')],
  [SceneId.LOANS]: () => [...TABLE_TOP, put(thing.BOOK, 14, 27), put(thing.BOOK, 28, 27), block(48, 14, 30, 26, 'k'), block(49, 15, 28, 24, 'w'), ...lineUp(['aaaaaaaaaaaaaaaaaaaa'], { x: 53, y: 20, columns: 1, lines: 5, stepX: 0, stepY: 4 })],
  [SceneId.VIOLIN]: () => [...TABLE_TOP, put(thing.VIOLIN, 42, 24), put(thing.NOTE, 20, 9), put(thing.NOTE, 66, 6), put(thing.NOTE, 78, 14)],
  [SceneId.FOUR_NOTES]: () => [...PAGE, ...lineUp(['a'.repeat(W - 16)], { x: 8, y: 12, columns: 1, lines: 5, stepX: 0, stepY: 5 }), put(thing.NOTE, 16, 14), put(thing.NOTE, 36, 9), put(thing.NOTE, 56, 19), put(thing.NOTE, 74, 12)],
});

export const drawScene = (sceneId) => compose(SCENE_SIZE, SCENES[sceneId]());
