import Phaser from 'phaser';
import { EffectFrame, TextureKey } from '../assets.js';
import { Depth } from './depth.js';

const GLOW_RADIUS = 64;
const PLAYER_LIGHT_RADIUS = 76;

export const createDarkness = (scene, { width, height }, shadeLook) => {
  const createTexture = (isShown) =>
    scene.make.renderTexture({ x: 0, y: 0, width, height }, isShown).setOrigin(0);
  const shade = createTexture(false);
  const veil = createTexture(true).setDepth(Depth.DARKNESS);
  const brush = scene.make
    .image({ key: TextureKey.PROPS, frame: EffectFrame.GLOW }, false)
    .setOrigin(0.5);

  const carve = (texture, { x, y }, radius) =>
    texture.erase(brush.setScale(radius / GLOW_RADIUS), x, y);

  scene.events.once(Phaser.Scenes.Events.SHUTDOWN, () => {
    shade.destroy();
    brush.destroy();
  });

  return {
    setLights(lights) {
      shade.clear().fill(shadeLook.color, shadeLook.alpha);
      lights.forEach((light) => carve(shade, light, light.radius));
    },
    setShown: (isShown) => veil.setVisible(isShown),
    render(position) {
      veil.clear();
      veil.draw(shade);
      carve(veil, position, PLAYER_LIGHT_RADIUS);
    },
  };
};
