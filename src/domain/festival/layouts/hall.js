import { ActivityId, KEEPSAKE_STATION } from '../festivalIds.js';
import { FestiveProp } from '../festiveProps.js';
import { flat, thing, wallSwag } from './pieces.js';

const dress = (swagType) => [
  wallSwag(swagType, 13, 10),
  wallSwag(swagType, 17, 10),
  thing(FestiveProp.KEEPSAKE_STAND, 24, 12, { station: KEEPSAKE_STATION }),
];

export const SPRING_HALL = Object.freeze([
  ...dress(FestiveProp.FLOWER_GARLAND),
  thing(FestiveProp.ARRANGEMENT_TABLE, 21, 12, { width: 2, station: ActivityId.BOUQUET }),
  thing(FestiveProp.SEED_TABLE, 12, 18, { width: 2, station: ActivityId.SEED_SWAP }),
  thing(FestiveProp.COMMUNITY_BED, 15, 18, {
    width: 2,
    station: ActivityId.COMMUNITY_BED,
    after: FestiveProp.PLANTED_BED,
  }),
]);

export const SUMMER_HALL = Object.freeze([
  ...dress(FestiveProp.SUN_BUNTING),
  thing(FestiveProp.SAND_TRAY, 21, 12, { width: 2, station: ActivityId.MOSAIC }),
  thing(FestiveProp.SHARED_TABLE, 11, 18, { width: 3, station: ActivityId.REFRESHMENTS }),
  flat(FestiveProp.CUSHION, 16, 18, { station: ActivityId.SUNSET }),
]);

export const AUTUMN_HALL = Object.freeze([
  ...dress(FestiveProp.HARVEST_BUNTING),
  thing(FestiveProp.FAIR_TABLE, 21, 12, {
    width: 2,
    station: ActivityId.BASKETS,
    after: FestiveProp.FULL_BASKETS,
  }),
  thing(FestiveProp.SHARED_TABLE, 12, 18, { width: 3, station: ActivityId.SHARED_TABLE }),
]);

export const WINTER_HALL = Object.freeze([
  wallSwag(FestiveProp.LIGHT_STRING, 13, 10),
  wallSwag(FestiveProp.LIGHT_STRING, 17, 10),
  thing(FestiveProp.SOUP_CAULDRON, 21, 12, { station: ActivityId.CAULDRON }),
  flat(FestiveProp.CUSHION, 24, 12),
  flat(FestiveProp.CUSHION, 12, 18),
  flat(FestiveProp.CUSHION, 13, 18),
]);
