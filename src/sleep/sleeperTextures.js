import { paintFigures } from '../people/villagerTextures.js';
import { SLEEPER_SHEET, drawSleepers } from './sleeperSheet.js';

export const paintSleepers = (textures, key) =>
  paintFigures(textures, key, SLEEPER_SHEET, drawSleepers());
