import Phaser from 'phaser';
import { canopyOf } from '../domain/forest/canopy.js';
import { TILE_SIZE } from '../domain/terrain.js';
import { Depth } from '../scenes/depth.js';

const KEY = 'canopy-shade';
const SHADE = Object.freeze([22, 44, 54]);
const DEEPEST = 92;
const CHANNELS = 4;

const paint = (context, { columns, rows, values }) => {
  const image = context.createImageData(columns, rows);
  values.forEach((cover, index) =>
    image.data.set([...SHADE, Math.round(cover ** 1.4 * DEEPEST)], index * CHANNELS),
  );
  context.putImageData(image, 0, 0);
};

export const createCanopyShade = (scene, map) => {
  const canopy = canopyOf(map);
  if (canopy.isEmpty) return;
  if (scene.textures.exists(KEY)) scene.textures.remove(KEY);
  const texture = scene.textures.createCanvas(KEY, canopy.columns, canopy.rows);
  if (texture === null) return;
  paint(texture.context, canopy);
  texture.refresh();
  texture.setFilter(Phaser.Textures.FilterMode.LINEAR);
  scene.add.image(0, 0, KEY).setOrigin(0).setScale(TILE_SIZE).setDepth(Depth.CLOUD_SHADOW);
};
