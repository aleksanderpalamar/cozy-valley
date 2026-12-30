import { RegionId } from '../domain/regionIds.js';

const DRIFT = 0xd8f4f0;
const DEEP_SHADE = Object.freeze({ color: 0x061a33, alpha: 0.74 });

const look = (tint, motes, shade = DEEP_SHADE) => Object.freeze({ tint, shade, motes: Object.freeze(motes) });

export const SEABED_LOOKS = Object.freeze({
  [RegionId.SEA_SHALLOWS]: look('#e6efff', { tint: DRIFT, frequency: 190 }),
  [RegionId.SEA_REEF]: look('#dbe8ff', { tint: DRIFT, frequency: 130 }),
  [RegionId.SEA_WRECK]: look('#cfdefa', { tint: DRIFT, frequency: 120 }),
  [RegionId.SEA_BLUE]: look('#cadcff', { tint: DRIFT, frequency: 110 }),
  [RegionId.SEA_DEEP]: look('#8ea6dc', { tint: 0x9fe9ff, frequency: 100 }),
});
