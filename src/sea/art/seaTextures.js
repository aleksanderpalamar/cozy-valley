import { TextureKey } from '../../assets.js';
import { paintGrid, placeFrame } from '../../people/paintPeople.js';
import { createSheetTexture } from '../../people/sheetTexture.js';
import { ANIMAL_SHEET, drawAnimals } from './animalSheet.js';
import { BOAT_SHEET, drawBoats } from './boatSheet.js';
import { paintCaustics, paintSunShaft, paintWaterMarks } from './lightTextures.js';
import { REEF_WALL_SHEET, drawReefWall } from './reefWall.js';
import { SEA_INKS } from './seaInks.js';
import { SEA_SHEET, drawSea } from './seaSheet.js';
import { WAVE_INKS, WAVE_SHEET, drawWaves } from '../../water/waveShapes.js';

const paintSheet = (textures, key, sheet, drawings, inks = SEA_INKS) => {
  const texture = createSheetTexture(textures, key, sheet);
  if (texture === null) return;
  const { width, height } = sheet.frame;
  drawings.forEach(({ name, grid }, index) => {
    const place = placeFrame(sheet, index);
    texture.add(name, 0, place.x, place.y, width, height);
    paintGrid(texture.context, grid, inks, place);
  });
  texture.refresh();
};

export const paintSeaTextures = (textures) => {
  paintSheet(textures, TextureKey.SEA_PROPS, SEA_SHEET, drawSea());
  paintSheet(textures, TextureKey.SEA_ANIMALS, ANIMAL_SHEET, drawAnimals());
  paintSheet(textures, TextureKey.ROWBOAT, BOAT_SHEET, drawBoats());
  paintSheet(textures, TextureKey.REEF_WALL, REEF_WALL_SHEET, drawReefWall());
  paintSheet(textures, TextureKey.WAVES, WAVE_SHEET, drawWaves(), WAVE_INKS);
  paintCaustics(textures);
  paintSunShaft(textures);
  paintWaterMarks(textures);
};
