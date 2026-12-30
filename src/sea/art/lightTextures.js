import { TextureKey } from '../../assets.js';
import { BUBBLE_SIZE, RIPPLE_SIZE, SHAFT_SIZE, WEB_SIZE, bubbleAt, rippleAt, shaftAt, webAt } from './lightPatterns.js';

const FULL = 255;

const paint = (textures, key, { width, height }, brightnessAt) => {
  const texture = textures.createCanvas(key, width, height);
  if (texture === null) return;
  const image = texture.context.createImageData(width, height);
  for (let index = 0; index < width * height; index += 1) {
    const alpha = Math.round(brightnessAt(index % width, Math.floor(index / width)) * FULL);
    image.data.set([FULL, FULL, FULL, alpha], index * 4);
  }
  texture.context.putImageData(image, 0, 0);
  texture.refresh();
};

export const paintCaustics = (textures) => paint(textures, TextureKey.CAUSTICS, WEB_SIZE, webAt);

export const paintSunShaft = (textures) => paint(textures, TextureKey.SUN_SHAFT, SHAFT_SIZE, shaftAt);

export const paintWaterMarks = (textures) => {
  paint(textures, TextureKey.BUBBLE, BUBBLE_SIZE, bubbleAt);
  paint(textures, TextureKey.RIPPLE, RIPPLE_SIZE, rippleAt);
};
