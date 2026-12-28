import { EffectFrame, TextureKey } from '../assets.js';
import { RegionId } from '../domain/regionIds.js';
import { caveLookOf } from './cave/caveLook.js';
import { Depth } from './depth.js';

const RUINS_MOTES = Object.freeze({ tint: 0xf6f0b8, frequency: 90 });

const motesOf = (regionId) =>
  regionId === RegionId.RUINS ? RUINS_MOTES : (caveLookOf(regionId)?.motes ?? null);

export const createMotes = (scene, regionId, { width, height }) => {
  const motes = motesOf(regionId);
  if (motes === null) return;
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
