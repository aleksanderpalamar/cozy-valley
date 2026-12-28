import Phaser from 'phaser';
import { EVERYDAY_ATTIRE, TextureKey } from '../../assets.js';
import { caveLookOf } from './caveLook.js';

const paintTinted = (context, image, tint) => {
  const { width, height } = image;
  context.drawImage(image, 0, 0);
  context.globalCompositeOperation = 'multiply';
  context.fillStyle = tint;
  context.fillRect(0, 0, width, height);
  context.globalCompositeOperation = 'destination-in';
  context.drawImage(image, 0, 0);
  context.globalCompositeOperation = 'source-over';
};

export const createCaveAttire = (scene, regionId) => {
  const tint = caveLookOf(regionId)?.tint ?? null;
  if (tint === null) return null;
  const { textures } = scene;
  const key = `${TextureKey.TERRAIN}-${regionId}`;
  if (!textures.exists(key)) {
    const image = textures.get(TextureKey.TERRAIN).getSourceImage();
    const texture = textures.createCanvas(key, image.width, image.height);
    if (texture === null) return null;
    paintTinted(texture.context, image, tint);
    texture.refresh();
  }
  scene.events.once(Phaser.Scenes.Events.SHUTDOWN, () => textures.remove(key));
  return Object.freeze({ ...EVERYDAY_ATTIRE, terrain: key });
};
