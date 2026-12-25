import { TextureKey } from '../../assets.js';
import { Depth } from '../depth.js';

const FOG_ALPHA = 0.62;
const FOG_SPEED = 7;
const CLOUD_ALPHA = 0.17;
const CLOUD_SPEED = 9;
const CLOUD_SCALE = 2;
const CLOUD_TINT = 0x2b2740;
const SCATTERED_COVER = 0.35;

const createVeil = (scene, { width, height }, textureKey, depth) =>
  scene.add.tileSprite(0, 0, width, height, textureKey).setOrigin(0).setDepth(depth).setVisible(false);

const showVeil = (veil, alpha, offset) => {
  veil.setVisible(alpha > 0).setAlpha(alpha);
  veil.tilePositionX = Math.round(offset);
};

const scatterOf = (cover) =>
  cover <= SCATTERED_COVER
    ? cover / SCATTERED_COVER
    : Math.max(0, 1 - (cover - SCATTERED_COVER) / SCATTERED_COVER);

export const createSkyVeils = (scene, world) => {
  const fog = createVeil(scene, world, TextureKey.FOG, Depth.FOG);
  const clouds = createVeil(scene, world, TextureKey.CLOUDS, Depth.CLOUD_SHADOW)
    .setTint(CLOUD_TINT)
    .setTileScale(CLOUD_SCALE);

  return {
    render({ air, daylight, seconds, isReduced }) {
      const drift = isReduced ? 0 : seconds;
      const shadows = isReduced ? 0 : scatterOf(air.cover) * daylight * CLOUD_ALPHA;
      showVeil(fog, air.fog * FOG_ALPHA, drift * FOG_SPEED);
      showVeil(clouds, shadows, (-drift * CLOUD_SPEED) / CLOUD_SCALE);
    },
  };
};
