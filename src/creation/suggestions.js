import { DEFAULT_LOOK, HairStyle } from '../domain/protagonist/lookCatalog.js';
import { Physique } from '../domain/protagonist/physique.js';

export const SUGGESTED_LOOKS = Object.freeze({
  [Physique.TYPE_A]: DEFAULT_LOOK,
  [Physique.TYPE_B]: Object.freeze({ ...DEFAULT_LOOK, hairStyle: HairStyle.SHORT }),
});
