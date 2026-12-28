import Phaser from 'phaser';
import { EffectFrame, TextureKey } from '../assets.js';
import { Depth } from './depth.js';

const GLOW_RADIUS = 64;
const SHRINK = 4;
const LAMP_TINT = 0xffeccb;
const NEUTRAL = 0xffffff;

const toColor = ([red, green, blue]) => Phaser.Display.Color.GetColor(red, green, blue);

export const createDaylightView = (scene, { width, height }) => {
  const veil = scene.add
    .renderTexture(0, 0, Math.ceil(width / SHRINK), Math.ceil(height / SHRINK))
    .setOrigin(0)
    .setScale(SHRINK)
    .setBlendMode(Phaser.BlendModes.MULTIPLY)
    .setDepth(Depth.DARKNESS);
  veil.texture.setFilter(Phaser.Textures.FilterMode.LINEAR);
  const brush = scene.make
    .image({ key: TextureKey.PROPS, frame: EffectFrame.GLOW }, false)
    .setOrigin(0.5);
  let shownKey = null;

  scene.events.once(Phaser.Scenes.Events.SHUTDOWN, () => brush.destroy());

  const paint = (light) =>
    veil.draw(
      brush
        .setScale(light.radius / GLOW_RADIUS / SHRINK)
        .setTint(light.halo ?? LAMP_TINT)
        .setAlpha(light.strength),
      light.x / SHRINK,
      light.y / SHRINK,
    );

  return {
    setShown(isShown) {
      shownKey = null;
      if (!isShown) veil.setVisible(false);
    },
    render(tint, lights) {
      const color = toColor(tint);
      const key = JSON.stringify([color, lights.map(({ strength }) => strength), lights.length]);
      if (key === shownKey) return;
      shownKey = key;
      veil.setVisible(color !== NEUTRAL);
      veil.clear().fill(color);
      lights.filter(({ strength }) => strength > 0).forEach(paint);
    },
  };
};
