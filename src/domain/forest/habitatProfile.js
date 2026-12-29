import { RegionId } from '../regionIds.js';
import { regionMapOf } from '../regionMaps.js';
import { canopyOf, coverAt } from './canopy.js';
import { areaAt } from './forestAreas.js';

export const Biome = Object.freeze({ ARAUCARIA_FOREST: 'araucaria-forest' });

export const AnimalOrigin = Object.freeze({ WILD: 'wild', DOMESTIC: 'domestic' });

const WILD_PLACES = Object.freeze({
  [RegionId.FOREST]: Object.freeze({ biome: Biome.ARAUCARIA_FOREST, findArea: areaAt }),
});

export const describeHabitat = (regionId, tile) => {
  const place = WILD_PLACES[regionId];
  const area = place?.findArea(tile) ?? null;
  if (area === null) return null;
  const { areaId, hasWater, hasShelter, quietHours } = area;
  return {
    regionId,
    areaId,
    biome: place.biome,
    origin: AnimalOrigin.WILD,
    hasWater,
    hasShelter,
    quietHours,
    cover: coverAt(canopyOf(regionMapOf(regionId)), tile),
  };
};
