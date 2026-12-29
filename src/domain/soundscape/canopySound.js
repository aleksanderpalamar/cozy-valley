import { canopyOf, coverAt } from '../forest/canopy.js';
import { RegionId } from '../regionIds.js';
import { regionMapOf } from '../regionMaps.js';

const SHELTERED = 0.55;
const RUSTLING = Object.freeze({ least: 0.6, extra: 0.55 });
const LEAFY_REGIONS = Object.freeze([RegionId.FOREST]);

export const breezeUnder = ({ location }, { wind, leaves }) => {
  if (!LEAFY_REGIONS.includes(location.regionId)) return { wind, leaves };
  const cover = coverAt(canopyOf(regionMapOf(location.regionId)), location);
  return {
    wind: wind * (1 - SHELTERED * cover),
    leaves: leaves * (RUSTLING.least + RUSTLING.extra * cover),
  };
};
