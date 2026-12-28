import { SEASON_ATTIRE, TextureKey } from '../../assets.js';
import { paintGrid, placeFrame } from '../../people/paintPeople.js';
import { createSheetTexture } from '../../people/sheetTexture.js';
import { annexInksOf } from './annexInks.js';
import { ANNEX_SHEET, drawAnnexes } from './annexSheet.js';
import { FURNITURE_INKS } from './furnitureFrame.js';
import { FURNITURE_SHEET, drawFurniture } from './furnitureSheet.js';

const paintDrawings = (textures, key, sheet, { drawings, inks }) => {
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

export const paintHome = (textures) => {
  paintDrawings(textures, TextureKey.FURNITURE, FURNITURE_SHEET, {
    drawings: drawFurniture(),
    inks: FURNITURE_INKS,
  });
  Object.entries(SEASON_ATTIRE).forEach(([season, { annexes }]) =>
    paintDrawings(textures, annexes, ANNEX_SHEET, {
      drawings: drawAnnexes(season),
      inks: annexInksOf(season),
    }),
  );
};
