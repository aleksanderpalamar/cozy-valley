import { Prop } from '../../props.js';
import { ActivityId, KEEPSAKE_STATION } from '../festivalIds.js';
import { FestiveProp } from '../festiveProps.js';
import { Stage, flat, scatter, swag, thing } from './pieces.js';

const hang = (type) => [
  ...swag(type, 38, 24),
  ...swag(type, 39, 28),
  ...swag(type, 21, 19),
  ...swag(type, 25, 19),
];

export const SPRING_PLAZA = Object.freeze([
  ...hang(FestiveProp.FLOWER_GARLAND),
  thing(FestiveProp.ARRANGEMENT_TABLE, 39, 25, { width: 2, station: ActivityId.BOUQUET, stage: Stage.EARLY }),
  thing(FestiveProp.KEEPSAKE_STAND, 42, 25, { station: KEEPSAKE_STATION }),
  thing(FestiveProp.SEED_TABLE, 39, 29, { width: 2, station: ActivityId.SEED_SWAP }),
  thing(FestiveProp.COMMUNITY_BED, 22, 30, {
    width: 2,
    station: ActivityId.COMMUNITY_BED,
    after: FestiveProp.PLANTED_BED,
    stage: Stage.EARLY,
  }),
  thing(FestiveProp.FLOWER_VASE, 35, 25),
  thing(FestiveProp.FLOWER_VASE, 37, 25),
  thing(FestiveProp.FLOWER_VASE, 21, 28),
  thing(FestiveProp.FLOWER_VASE, 41, 32),
  ...scatter(FestiveProp.PETALS, [27, 23], [33, 22], [36, 27], [29, 29], [40, 27], [26, 31], [34, 31], [24, 32]),
]);

export const AUTUMN_PLAZA = Object.freeze([
  ...hang(FestiveProp.HARVEST_BUNTING),
  thing(FestiveProp.FAIR_TABLE, 39, 25, {
    width: 2,
    station: ActivityId.BASKETS,
    after: FestiveProp.FULL_BASKETS,
    stage: Stage.EARLY,
  }),
  thing(FestiveProp.KEEPSAKE_STAND, 42, 25, { station: KEEPSAKE_STATION }),
  thing(FestiveProp.SHARED_TABLE, 39, 29, { width: 3, station: ActivityId.SHARED_TABLE }),
  thing(FestiveProp.PUMPKIN_HEAP, 35, 25),
  thing(FestiveProp.PUMPKIN_HEAP, 37, 25),
  thing(FestiveProp.PUMPKIN_HEAP, 21, 28),
  thing(Prop.HAY, 22, 30, { stage: Stage.EARLY }),
  thing(Prop.HAY, 24, 30),
  ...scatter(FestiveProp.LEAF_PILE, [27, 23], [33, 22], [36, 27], [29, 29], [23, 31], [26, 31], [34, 31], [41, 27]),
]);

export const WINTER_PLAZA = Object.freeze([
  ...hang(FestiveProp.LIGHT_STRING),
  thing(FestiveProp.LANTERN_RACK, 39, 25, {
    width: 2,
    station: ActivityId.LANTERNS,
    after: FestiveProp.LIT_RACK,
    stage: Stage.EARLY,
  }),
  thing(FestiveProp.KEEPSAKE_STAND, 42, 25, { station: KEEPSAKE_STATION }),
  thing(FestiveProp.DANCE_FIRE, 23, 30, { station: ActivityId.DANCE }),
  flat(FestiveProp.CUSHION, 40, 29, { station: ActivityId.QUIET_LIGHTS }),
  flat(FestiveProp.CUSHION, 41, 29),
  thing(FestiveProp.SNOW_LANTERN, 39, 29),
  thing(FestiveProp.SNOW_LANTERN, 35, 25, { stage: Stage.EARLY }),
  thing(FestiveProp.SNOW_LANTERN, 37, 25, { stage: Stage.EARLY }),
  thing(FestiveProp.SNOW_LANTERN, 20, 28),
  thing(FestiveProp.SNOW_LANTERN, 20, 32),
  thing(FestiveProp.SNOW_LANTERN, 41, 32),
]);
