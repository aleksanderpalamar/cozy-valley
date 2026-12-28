import { listWaters, paintWaterMask } from '../domain/illumination/waterArea.js';
import { findShapedTiles } from '../scenes/terrainLayers.js';

const readSheet = (image) => {
  const canvas = document.createElement('canvas');
  Object.assign(canvas, { width: image.width, height: image.height });
  const context = canvas.getContext('2d', { willReadFrequently: true });
  context.drawImage(image, 0, 0);
  return context.getImageData(0, 0, image.width, image.height);
};

export const readWater = (textures, map, textureKey) => {
  const waters = listWaters(map);
  if (waters.length === 0) return null;
  const sheet = readSheet(textures.get(textureKey).getSourceImage());
  return paintWaterMask(map, sheet, waters.map((water) => findShapedTiles(map, water)));
};
