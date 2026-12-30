import { SCENE_SIZE, TABLE_TOP } from './backdrops.js';
import { block, lineUp, put } from './brushes.js';
import { CLOUD, FISH, GOLD_FISH, SUN } from './natureSprites.js';
import * as sea from './seaSprites.js';
import { SceneId } from './sceneIds.js';

const { width: W, height: H } = SCENE_SIZE;

const shaft = (x, ink) => Array.from({ length: 9 }, (_, step) => block(x - step * 2, step * 4, 5, 4, ink));
const bubbles = [[70, 8], [73, 14], [69, 20], [74, 25]].map(([x, y]) => block(x, y, 2, 2, 'w'));
const seabed = (body, sand, shade) => [block(0, 0, W, H, body), block(0, 38, W, 10, sand), block(0, 38, W, 1, shade)];
const SUNNY = [...seabed('u', 'p', 'y'), block(0, 0, W, 2, 'w'), ...shaft(34, 's'), ...shaft(72, 's')];
const REEF = [...seabed('u', 'y', 'o'), ...shaft(56, 's')];
const PLAIN = [...seabed('n', 'h', 'a'), ...shaft(48, 'u')];
const ABYSS = seabed('m', 'n', 'v');
const SURFACE = [block(0, 0, W, 22, 's'), block(0, 22, W, 26, 'u'), block(0, 22, W, 1, 'w')];

export const SEA_SCENES = Object.freeze({
  [SceneId.PIER_BELOW]: () => [...SUNNY, block(0, 2, 34, 4, 'd'), put(sea.POST, 6, 6), put(sea.POST, 6, 18), put(sea.POST, 6, 28), put(sea.POST, 24, 6), put(sea.POST, 24, 18), put(sea.POST, 24, 28), put(sea.GRASS, 46, 33), put(sea.GRASS, 80, 34), put(FISH, 58, 20), put(FISH, 74, 28)],
  [SceneId.ONE_BREATH]: () => [...SUNNY, ...bubbles, put(sea.DIVER, 36, 20), block(8, 6, 34, 7, 'k'), block(10, 8, 20, 3, 's'), put(sea.GRASS, 14, 34), put(sea.GRASS, 82, 34)],
  [SceneId.SURFACING]: () => [...SURFACE, put(SUN, 78, 4), put(sea.ROWBOAT, 10, 16), put(sea.DIVER, 50, 24), ...bubbles.slice(2), put(CLOUD, 44, 4)],
  [SceneId.LITTLE_BOAT]: () => [...SURFACE, put(SUN, 76, 3), put(CLOUD, 12, 5), put(sea.ROWBOAT, 36, 15), block(47, 26, 1, 16, 'p'), block(44, 42, 7, 2, 'k'), put(FISH, 66, 32)],
  [SceneId.REEF_NEIGHBORS]: () => [...REEF, put(sea.BRAIN, 8, 33), put(sea.CORAL, 24, 32), put(sea.FAN, 38, 31), put(sea.BRAIN, 54, 34), put(sea.CORAL, 70, 33), put(sea.FAN, 82, 32), put(GOLD_FISH, 16, 14), put(FISH, 46, 20), put(GOLD_FISH, 70, 10)],
  [SceneId.DIVING_GEAR]: () => [...TABLE_TOP, put(sea.MASK, 14, 28), put(sea.FLIPPERS, 40, 27), put(sea.TANK, 66, 25)],
  [SceneId.AIR_TANK]: () => [...PLAIN, put(sea.TANK, 12, 14), ...bubbles, put(sea.DIVER, 38, 20), put(sea.GRASS, 80, 33)],
  [SceneId.OPEN_WATER]: () => [...PLAIN, put(sea.TURTLE, 14, 10), put(sea.RAY, 58, 18), ...lineUp(FISH, { x: 8, y: 28, columns: 2, stepX: 18 }), put(sea.GRASS, 84, 33)],
  [SceneId.DEEP_LIGHTS]: () => [...ABYSS, put(sea.JELLY, 14, 8), put(sea.JELLY, 42, 18), put(sea.JELLY, 76, 6), ...[[28, 30], [62, 28], [88, 24], [6, 26], [54, 8]].map(([x, y]) => block(x, y, 2, 2, 's')), put(sea.FAN, 64, 32)],
  [SceneId.SEA_FLOWERS]: () => [...SURFACE, put(SUN, 42, 6), ...lineUp(sea.FLOWERS, { x: 10, y: 28, columns: 5, stepX: 17 }), block(0, 40, W, 8, 'p'), block(0, 40, W, 1, 'w')],
  [SceneId.SEA_STONES]: () => [...PLAIN, ...lineUp(sea.MARKED_STONE, { x: 10, y: 30, columns: 4, stepX: 22 }), put(FISH, 40, 12)],
});
