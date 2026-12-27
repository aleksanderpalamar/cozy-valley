import { TextureKey } from '../../assets.js';
import { paintGrid, placeFrame } from '../../people/paintPeople.js';
import { createSheetTexture } from '../../people/sheetTexture.js';
import { inksOf } from './stoneInks.js';
import { STONE_SHEET, drawStonework } from './stoneSheet.js';

export const paintStonework = (textures) => {
  const texture = createSheetTexture(textures, TextureKey.STONEWORK, STONE_SHEET);
  if (texture === null) return;
  const { width, height } = STONE_SHEET.frame;
  drawStonework().forEach(({ type, name, grid }, index) => {
    const place = placeFrame(STONE_SHEET, index);
    texture.add(name, 0, place.x, place.y, width, height);
    paintGrid(texture.context, grid, inksOf(type), place);
  });
  texture.refresh();
};
