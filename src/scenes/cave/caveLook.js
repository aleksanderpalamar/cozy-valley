import { RegionId } from '../../domain/regionIds.js';
import { SEABED_LOOKS } from '../../sea/seabedLooks.js';

const look = ({ tint = null, color, alpha, motes }) =>
  Object.freeze({ tint, shade: Object.freeze({ color, alpha }), motes: Object.freeze(motes) });

const CAVE_LOOKS = Object.freeze({
  [RegionId.CAVE]: look({ color: 0x141027, alpha: 0.62, motes: { tint: 0x9fe3ff, frequency: 140 } }),
  [RegionId.CAVE_GALLERIES]: look({ tint: '#f0cfa6', color: 0x1d1220, alpha: 0.58, motes: { tint: 0xf2d9a8, frequency: 200 } }),
  [RegionId.CAVE_CRYSTALS]: look({ tint: '#d9c2ff', color: 0x1b1038, alpha: 0.54, motes: { tint: 0xe3c4ff, frequency: 90 } }),
  [RegionId.CAVE_DEPTHS]: look({ tint: '#a4dccb', color: 0x0c1a2b, alpha: 0.62, motes: { tint: 0xa8f0d8, frequency: 120 } }),
  [RegionId.CAVE_ANCIENT]: look({ tint: '#e6b99a', color: 0x1f0f16, alpha: 0.6, motes: { tint: 0xffd48a, frequency: 260 } }),
});

const EVERYDAY_LOOK = CAVE_LOOKS[RegionId.CAVE];

export const caveLookOf = (regionId) => CAVE_LOOKS[regionId] ?? SEABED_LOOKS[regionId] ?? null;

export const shadeOf = (regionId) => (caveLookOf(regionId) ?? EVERYDAY_LOOK).shade;
