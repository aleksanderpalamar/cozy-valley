import { SEASON_ATTIRE } from '../assets.js';
import { paintGrid, placeFrame } from '../people/paintPeople.js';
import { createSheetTexture } from '../people/sheetTexture.js';
import { WEED_SHEET, drawWeeds, weedPalette } from './weeds.js';

const paintSeason = (textures, key, palette) => {
  const texture = createSheetTexture(textures, key, WEED_SHEET);
  if (texture === null) return;
  const { width, height } = WEED_SHEET.frame;
  drawWeeds().forEach(({ name, grid }, index) => {
    const place = placeFrame(WEED_SHEET, index);
    texture.add(name, 0, place.x, place.y, width, height);
    paintGrid(texture.context, grid, palette, place);
  });
  texture.refresh();
};

export const paintWeeds = (textures) =>
  Object.entries(SEASON_ATTIRE).forEach(([season, { weeds }]) =>
    paintSeason(textures, weeds, weedPalette(season)),
  );
