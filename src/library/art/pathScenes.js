import { SketchId } from '../../domain/inquiry/inquiryIds.js';
import { LAKE, MEADOW, PAGE } from './backdrops.js';
import { block, put } from './brushes.js';
import { LEAF, SUN, TREE } from './natureSprites.js';
import { SceneId } from './sceneIds.js';
import { CARD, CLOTH, RIBBON, SKETCHES } from './signSketches.js';

const gust = (y) => [block(20, y, 34, 1, 'w'), block(56, y, 12, 1, 'w')];
const bank = [block(0, 38, 96, 10, 'g'), block(0, 38, 96, 1, 't')];
const post = (x) => block(x, 8, 2, 32, 'd');

export const PATH_SCENES = Object.freeze({
  [SceneId.WIND_SIGNS]: () => [...MEADOW, put(SUN, 6, 4), ...gust(10), ...gust(18), ...gust(25), put(RIBBON, 76, 16), put(CLOTH, 32, 8), put(CARD, 56, 19), put(LEAF, 22, 22), put(TREE, 84, 21)],
  [SceneId.WATER_SOUND]: () => [
    ...LAKE, ...bank, post(24), post(70), block(24, 8, 48, 2, 'd'),
    put(SKETCHES[SketchId.LONG_REED], 32, 10), put(SKETCHES[SketchId.MIDDLE_REED], 45, 10), put(SKETCHES[SketchId.SHORT_REED], 58, 10),
    put(SKETCHES[SketchId.LOW_NOTE], 6, 22), put(SKETCHES[SketchId.MIDDLE_NOTE], 78, 26), put(SKETCHES[SketchId.HIGH_NOTE], 88, 20),
  ],
  [SceneId.DRAWN_SIGNS]: () => [
    ...PAGE, block(5, 5, 86, 38, 'w'), put(SKETCHES[SketchId.FOOTPRINT], 14, 18), block(32, 10, 1, 28, 'h'),
    put(SKETCHES[SketchId.RINGS], 40, 18), block(60, 10, 1, 28, 'h'), put(SKETCHES[SketchId.FORK], 70, 18),
  ],
});
