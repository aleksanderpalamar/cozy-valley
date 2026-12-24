import { EffectFrame, TextureKey } from '../assets.js';

export const SPARKLE_ANIMATION = 'water-sparkle';
export const SPARKLE_PAUSE_MS = 1800;
const SPARKLE_FRAME_RATE = 3;

export const registerSparkle = (animations) => {
  if (animations.exists(SPARKLE_ANIMATION)) return;
  animations.create({
    key: SPARKLE_ANIMATION,
    frames: EffectFrame.SPARKLES.map((frame) => ({ key: TextureKey.PROPS, frame })),
    frameRate: SPARKLE_FRAME_RATE,
    repeat: -1,
    repeatDelay: SPARKLE_PAUSE_MS,
  });
};
