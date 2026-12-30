import { REGIONS } from '../regions.js';

export const isOpenAir = (regionId) => {
  const region = REGIONS[regionId];
  return region !== undefined && region.interior === null && !region.isDark && region.depth === null;
};
