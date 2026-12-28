import { DEFAULT_LOOK, HairStyle } from '../domain/protagonist/lookCatalog.js';
import { Physique } from '../domain/protagonist/physique.js';

export const SUGGESTED_LOOKS = Object.freeze({
  [Physique.FEMININE]: DEFAULT_LOOK,
  [Physique.MASCULINE]: Object.freeze({ ...DEFAULT_LOOK, hairStyle: HairStyle.SHORT }),
});
