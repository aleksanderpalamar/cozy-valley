import { FIELD, LAKE, MEADOW, NIGHT, NIGHT_LAKE, SCENE_SIZE } from './backdrops.js';
import { block, lineUp, put } from './brushes.js';
import { LANTERN } from './farmSprites.js';
import * as legend from './legendSprites.js';
import { BARE_TREE, CLOUD, LEAF, MOON, SPROUT, TREE } from './natureSprites.js';
import { SceneId } from './sceneIds.js';
import { CUP } from './thingSprites.js';

const { width: W, height: H } = SCENE_SIZE;
const leaves = [[34, 8], [58, 12], [30, 20], [62, 24], [46, 5]].map(([x, y]) => put(LEAF, x, y));
const steps = [[14, 40], [26, 36], [38, 40], [50, 36]].map(([x, y]) => put(legend.REVERSED_STEP, x, y));
const stoneRing = [[30, 34], [40, 31], [52, 31], [62, 34], [58, 41], [46, 43], [34, 41]].map(([x, y]) => put(legend.STONE, x, y));
const nightRoom = [block(0, 0, W, 36, 'm'), block(0, 36, W, H - 36, 'd'), block(8, 5, 22, 18, 'd'), block(10, 7, 18, 14, 'n')];

export const LEGEND_SCENES = Object.freeze({
  [SceneId.SACI]: () => [...MEADOW, put(legend.FUNNEL, 38, 16), ...leaves, put(legend.CAP, 42, 9), put(TREE, 8, 20), put(TREE, 76, 21)],
  [SceneId.CURUPIRA]: () => [...FIELD, put(legend.BIG_TREE, 66, 16), put(legend.BIG_TREE, 2, 18), ...steps, put(legend.SMALL_GUARDIAN, 56, 21)],
  [SceneId.BOITATA]: () => [...NIGHT, put(MOON, 76, 4), put(legend.LIGHT_SNAKE, 34, 27), ...lineUp(['l.l', '.l.'], { x: 6, y: 41, columns: 9, stepX: 10 })],
  [SceneId.IARA]: () => [...NIGHT_LAKE, put(MOON, 74, 4), put(legend.SINGER, 40, 13), block(36, 25, 22, 1, 's'), block(40, 28, 14, 1, 's'), put(legend.STONE, 12, 36)],
  [SceneId.BOTO]: () => [...LAKE, put(CLOUD, 10, 3), put(legend.PINK_DOLPHIN, 36, 21), block(34, 30, 20, 1, 'w'), put(legend.STRAW_HAT, 60, 20)],
  [SceneId.MATINTA]: () => [...NIGHT, put(MOON, 76, 4), block(8, 22, 44, 20, 'k'), block(9, 23, 42, 18, 'p'), block(4, 17, 52, 6, 'r'), block(18, 27, 14, 11, 'y'), put(CUP, 20, 31), put(legend.BIRD, 32, 8)],
  [SceneId.CUCA]: () => [...nightRoom, put(MOON, 14, 9), put(legend.SOFT_SHADOW, 40, 26), put(legend.CRADLE, 62, 28)],
  [SceneId.MULA]: () => [...NIGHT, put(MOON, 78, 4), block(0, 36, W, 8, 'b'), put(legend.MULE, 34, 23), put(legend.BOWL, 12, 38)],
  [SceneId.CORPO_SECO]: () => [...FIELD, block(36, 33, 26, 10, 'p'), ...stoneRing, put(BARE_TREE, 74, 20), put(SPROUT, 47, 35)],
  [SceneId.NEGRINHO]: () => [...MEADOW, put(legend.HORSE_AND_BOY, 44, 21), put(CLOUD, 68, 4), put(legend.CANDLE, 14, 31)],
  [SceneId.STORY_CIRCLE]: () => [...NIGHT, put(MOON, 8, 4), put(legend.FIRE, 43, 31), put(legend.TELLER, 22, 28), put(legend.LISTENER, 64, 28), put(LANTERN, 82, 26), put(legend.LISTENER, 6, 33)],
});
