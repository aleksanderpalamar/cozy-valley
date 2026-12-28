import { MEADOW, NIGHT, SCENE_SIZE, TABLE_TOP } from './backdrops.js';
import { block, put } from './brushes.js';
import { TREE } from './natureSprites.js';
import { SceneId } from './sceneIds.js';
import * as stone from './stoneSprites.js';

const { width: W, height: H } = SCENE_SIZE;

const spike = (x, y, height) =>
  Array.from({ length: height }, (_, step) => {
    const width = Math.max(1, Math.round(((height - step) / height) * 7));
    return block(x - Math.floor(width / 2), y + step, width, 1, step % 5 === 4 ? 'a' : 'h');
  });

const mound = (x, y, height) =>
  Array.from({ length: height }, (_, step) => {
    const width = Math.max(1, Math.round(((step + 1) / height) * 9));
    return block(x - Math.floor(width / 2), y - height + step, width, 1, step % 4 === 3 ? 'a' : 'h');
  });

const ROCK_WALL = [
  block(0, 0, W, H, 'a'),
  ...[[4, 5], [30, 3], [62, 7], [84, 4], [12, 40], [44, 42], [76, 39]].map(([x, y]) => block(x, y, 9, 2, 'n')),
];
const CAVE_ROOM = [block(0, 0, W, H, 'n'), block(0, 0, W, 5, 'm'), block(0, 38, W, 10, 'u'), block(0, 38, W, 1, 's')];
const HILLS = [block(0, 34, W, 14, 't'), block(10, 30, 30, 4, 't'), block(16, 27, 18, 3, 't'), block(62, 31, 28, 3, 't')];

export const STONE_SCENES = Object.freeze({
  [SceneId.ROCK_KINDS]: () => [...TABLE_TOP, put(stone.GRANITE, 10, 26), put(stone.QUARTZ_POINT, 38, 25), put(stone.ROSE_BLOCK, 54, 28), put(stone.IRON_STONE, 74, 27)],
  [SceneId.CRYSTAL_KINDS]: () => [...TABLE_TOP, put(stone.AMETHYST_CLUSTER, 8, 25), put(stone.TOURMALINE_ROD, 30, 24), put(stone.TOPAZ_POINT, 45, 26), put(stone.QUARTZ_POINT, 61, 25), put(stone.ROSE_BLOCK, 78, 28)],
  [SceneId.VEINS]: () => [...ROCK_WALL, put(stone.IRON_STONE, 8, 18), put(stone.SILVER_STONE, 41, 19), put(stone.GOLD_STONE, 73, 18)],
  [SceneId.CAVE_DRIPS]: () => [
    ...CAVE_ROOM, ...spike(20, 5, 18), ...spike(36, 5, 11), ...spike(66, 5, 21), ...spike(82, 5, 13),
    ...mound(20, 40, 9), ...mound(66, 40, 11), block(20, 26, 1, 2, 's'), block(36, 20, 1, 2, 's'), block(82, 24, 1, 2, 's'), block(28, 42, 14, 1, 's'), block(74, 44, 12, 1, 's'),
  ],
  [SceneId.STONE_GARDEN]: () => [...MEADOW, put(stone.IRON_LANTERN, 22, 24), block(42, 38, 34, 4, 'a'), block(42, 38, 34, 1, 'h'), put(stone.QUARTZ_POINT, 44, 29), put(stone.ROSE_BLOCK, 54, 32), put(stone.QUARTZ_POINT, 66, 29), put(TREE, 80, 20)],
  [SceneId.MAE_DO_OURO]: () => [...NIGHT, ...HILLS, put(stone.FALLING_LIGHT, 40, 8), block(22, 26, 6, 1, 'y'), block(24, 25, 2, 1, 'w')],
});
