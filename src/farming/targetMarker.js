import { EffectFrame, TextureKey } from '../assets.js';
import { TILE_SIZE } from '../domain/terrain.js';
import { Depth } from '../scenes/depth.js';

const VALID_LOOK = Object.freeze({ tint: 0xffffff, alpha: 0.95 });
const INVALID_LOOK = Object.freeze({ tint: 0xe98d69, alpha: 0.6 });

export const createTargetMarker = (scene) => {
  const marker = scene.add
    .image(0, 0, TextureKey.PROPS, EffectFrame.TARGET)
    .setDepth(Depth.AIR)
    .setVisible(false);

  return {
    hide: () => marker.setVisible(false),
    show({ column, row }, isValid) {
      const { tint, alpha } = isValid ? VALID_LOOK : INVALID_LOOK;
      marker
        .setPosition((column + 0.5) * TILE_SIZE, (row + 0.5) * TILE_SIZE)
        .setTint(tint)
        .setAlpha(alpha)
        .setVisible(true);
    },
  };
};
