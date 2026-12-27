import { TextureKey } from '../../assets.js';
import { paintGrid, placeFrame } from '../../people/paintPeople.js';
import { createSheetTexture } from '../../people/sheetTexture.js';
import { settleSnow, withSnow } from '../../cemetery/art/snowfall.js';
import { inksOf } from './stoneInks.js';
import { STONE_SHEET, drawStonework } from './stoneSheet.js';

const paintSheet = (textures, key, drawings, resolveInks) => {
  const texture = createSheetTexture(textures, key, STONE_SHEET);
  if (texture === null) return;
  const { width, height } = STONE_SHEET.frame;
  drawings.forEach(({ type, name, grid }, index) => {
    const place = placeFrame(STONE_SHEET, index);
    texture.add(name, 0, place.x, place.y, width, height);
    paintGrid(texture.context, grid, resolveInks(type), place);
  });
  texture.refresh();
};

const snowyInksOf = (type) => withSnow(inksOf(type));

export const paintStonework = (textures) => {
  const drawings = drawStonework();
  paintSheet(textures, TextureKey.STONEWORK, drawings, inksOf);
  paintSheet(textures, TextureKey.SNOWY_STONEWORK, drawings.map(settleSnow), snowyInksOf);
};
