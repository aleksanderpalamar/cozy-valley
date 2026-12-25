import { measureSheet, placeFrame } from './paintPeople.js';

export const createSheetTexture = (textures, key, sheet) => {
  const { width, height } = measureSheet(sheet);
  const texture = textures.createCanvas(key, width, height);
  if (texture === null) return null;
  for (let index = 0; index < sheet.count; index += 1) {
    const { x, y } = placeFrame(sheet, index);
    texture.add(index, 0, x, y, sheet.frame.width, sheet.frame.height);
  }
  return texture;
};
