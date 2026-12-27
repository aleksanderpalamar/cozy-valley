import { FIELD, MEADOW, NIGHT, SCENE_SIZE } from './backdrops.js';
import { block, lineUp, put } from './brushes.js';
import { LANTERN } from './farmSprites.js';
import * as memory from './memorySprites.js';
import { FLOWER, MOON, TREE } from './natureSprites.js';
import { SceneId } from './sceneIds.js';

const { width: W } = SCENE_SIZE;

export const MEMORY_SCENES = Object.freeze({
  [SceneId.HEADSTONES]: () => [...MEADOW, put(TREE, 6, 19), put(TREE, 80, 20), put(memory.TOMB, 26, 27), put(memory.TOMB, 44, 24), put(memory.TOMB, 62, 28), put(FLOWER, 38, 36), put(FLOWER, 56, 37), put(FLOWER, 74, 38)],
  [SceneId.HOUSE_SIGNS]: () => [...FIELD, ...lineUp(memory.DOOR, { x: 12, y: 22, columns: 3, stepX: 28 }), ...[13, 41, 69].map((x) => block(x, 9, 13, 12, 'p')), put(memory.COIL, 14, 12), put(memory.SMALL_POT, 42, 12), put(memory.OAR, 70, 10)],
  [SceneId.PAINTED_TRUNKS]: () => [...FIELD, block(0, 37, W, 11, 'p'), put(TREE, 2, 18), put(TREE, 84, 18), ...lineUp(memory.TRUNK, { x: 27, y: 25, columns: 3, stepX: 17 })],
  [SceneId.DOOR_CHAIR]: () => [...NIGHT, put(MOON, 78, 4), block(8, 8, 60, 32, 'p'), block(8, 5, 60, 4, 'r'), put(memory.DOOR, 22, 24), put(memory.CHAIR, 44, 29), put(LANTERN, 56, 27)],
});
