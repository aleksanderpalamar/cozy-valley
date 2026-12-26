import { GRANDFATHER_SHEET, drawGrandfather, grandfatherPalette } from './grandfather.js';
import { paintFigures } from './villagerTextures.js';

export const paintGrandfather = (textures, key) => {
  const palette = grandfatherPalette();
  const frames = drawGrandfather().map((grid) => ({ grid, palette }));
  paintFigures(textures, key, GRANDFATHER_SHEET, frames);
};
