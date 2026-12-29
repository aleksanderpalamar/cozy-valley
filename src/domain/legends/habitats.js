import { inDeepLevels } from '../cave/caveLevels.js';
import { RegionId } from '../regionIds.js';

export const Habitat = Object.freeze({
  COUNTRY_ROAD: 'country-road',
  FIELD: 'field',
  FRESH_WATER: 'fresh-water',
  REMOTE_PLACE: 'remote-place',
  HOUSE: 'house',
  SEASHORE: 'seashore',
  DEEP_FOREST: 'deep-forest',
  AMAZON_RIVER: 'amazon-river',
  AMAZON_VILLAGE: 'amazon-village',
  SOUTHERN_PLAINS: 'southern-plains',
  UNDERGROUND: 'underground',
});

const { COUNTRY_ROAD, FIELD, FRESH_WATER, REMOTE_PLACE, HOUSE, SEASHORE, UNDERGROUND, DEEP_FOREST } = Habitat;

export const REGION_HABITATS = Object.freeze({
  [RegionId.FARM]: Object.freeze([FIELD, FRESH_WATER]),
  [RegionId.ROAD]: Object.freeze([COUNTRY_ROAD, FIELD, FRESH_WATER]),
  [RegionId.RUINS]: Object.freeze([FIELD, REMOTE_PLACE]),
  [RegionId.FOREST]: Object.freeze([DEEP_FOREST, FIELD, FRESH_WATER]),
  [RegionId.CAVE]: Object.freeze([REMOTE_PLACE, UNDERGROUND]),
  ...inDeepLevels(Object.freeze([UNDERGROUND])),
  [RegionId.BEACH]: Object.freeze([SEASHORE]),
  [RegionId.HOME]: Object.freeze([HOUSE]),
});
