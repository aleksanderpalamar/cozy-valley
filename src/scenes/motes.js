import { EffectFrame, TextureKey } from '../assets.js';
import { RegionId } from '../domain/regionIds.js';
import { Depth } from './depth.js';

const MOTES = Object.freeze({
  [RegionId.RUINS]: Object.freeze({ tint: 0xf6f0b8, frequency: 90 }),
  [RegionId.CAVE]: Object.freeze({ tint: 0x9fe3ff, frequency: 140 }),
});

export const createMotes = (scene, regionId, { width, height }) => {
  const motes = MOTES[regionId];
  if (!motes) return;
  scene.add
    .particles(0, 0, TextureKey.PROPS, {
      frame: EffectFrame.GLINT,
      ...motes,
      x: { min: 0, max: width },
      y: { min: 0, max: height },
      lifespan: 6000,
      speedX: { min: -5, max: 5 },
      speedY: { min: -7, max: -2 },
      scale: { start: 0.5, end: 0.9 },
      alpha: { start: 0.7, end: 0 },
    })
    .setDepth(Depth.LIGHT);
};
