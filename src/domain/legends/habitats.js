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
});

const { COUNTRY_ROAD, FIELD, FRESH_WATER, REMOTE_PLACE, HOUSE, SEASHORE } = Habitat;

export const REGION_HABITATS = Object.freeze({
  [RegionId.FARM]: Object.freeze([FIELD, FRESH_WATER]),
  [RegionId.ROAD]: Object.freeze([COUNTRY_ROAD, FIELD, FRESH_WATER]),
  [RegionId.RUINS]: Object.freeze([FIELD, REMOTE_PLACE]),
  [RegionId.CAVE]: Object.freeze([REMOTE_PLACE]),
  [RegionId.BEACH]: Object.freeze([SEASHORE]),
  [RegionId.HOME]: Object.freeze([HOUSE]),
});
