import { FIELD, MEADOW, SCENE_SIZE, land } from './backdrops.js';
import { block, lineUp, put } from './brushes.js';
import * as forest from './forestSceneSprites.js';
import { CLOUD, SEEDLING, SUN } from './natureSprites.js';
import { SceneId } from './sceneIds.js';

const { width: W } = SCENE_SIZE;
const SHADE = land('t', 'm', 'd', 38);

export const FOREST_SCENES = Object.freeze({
  [SceneId.ARAUCARIAS]: () => [...MEADOW, put(CLOUD, 60, 3), ...lineUp(forest.ARAUCARIA, { x: 4, y: 17, columns: 6, stepX: 15 }), put(forest.ARAUCARIA, 11, 24), put(forest.ARAUCARIA, 56, 25), put(SEEDLING, 40, 40)],
  [SceneId.FOREST_FLOORS]: () => [...FIELD, ...lineUp(forest.ARAUCARIA, { x: 8, y: 4, columns: 3, stepX: 32 }), block(0, 21, W, 18, 't'), ...lineUp(forest.BROAD_CROWN, { x: 0, y: 19, columns: 7, stepX: 14 }), ...lineUp(forest.TREE_FERN, { x: 8, y: 31, columns: 4, stepX: 24 }), ...lineUp(forest.FERN, { x: 20, y: 39, columns: 4, stepX: 20 })],
  [SceneId.PINE_NUT]: () => [...MEADOW, put(forest.ARAUCARIA, 6, 16), put(forest.PINE_CONE, 34, 27), put(forest.PINE_NUT, 54, 32), put(forest.PINE_NUT, 64, 34), put(SEEDLING, 80, 33)],
  [SceneId.BROMELIAD_CUP]: () => [...SHADE, block(0, 27, W, 6, 'd'), block(0, 28, W, 3, 'b'), put(forest.BROMELIAD, 18, 20), put(forest.BROMELIAD, 58, 20), put(forest.FERN, 40, 40), put(forest.TREE_FERN, 78, 38)],
  [SceneId.REST_STONES]: () => [...FIELD, block(0, 38, W, 5, 'p'), put(forest.ARAUCARIA, 2, 15), put(forest.REST_STONE, 22, 27), put(forest.REST_STONE, 48, 27), put(forest.REST_STONE, 74, 27)],
  [SceneId.ROOT_PATH]: () => [...FIELD, ...lineUp(forest.PAVING, { x: 0, y: 36, columns: 7, stepX: 14 }), put(forest.ARAUCARIA, 40, 17), put(forest.ROOTS, 34, 33), put(forest.ROOTS, 48, 34), put(forest.FERN, 76, 29)],
  [SceneId.SHADOW_STONE]: () => [...FIELD, put(SUN, 72, 3), put(forest.REST_STONE, 42, 20), block(44, 33, 6, 12, 't'), block(38, 36, 16, 1, 'p'), block(38, 40, 16, 1, 'p'), block(38, 45, 16, 1, 'p')],
});
