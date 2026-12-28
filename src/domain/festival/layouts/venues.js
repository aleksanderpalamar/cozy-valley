import { RegionId } from '../../regionIds.js';
import { FestivalId } from '../festivalIds.js';
import { SHELTER_ID } from '../festivalVenue.js';
import { AUTUMN_HALL, SPRING_HALL, SUMMER_HALL, WINTER_HALL } from './hall.js';
import { AUTUMN_PLAZA, SPRING_PLAZA, WINTER_PLAZA } from './plaza.js';
import { SUMMER_SHORE } from './shore.js';

export const OUTDOORS = Object.freeze({
  [FestivalId.FIRST_FLOWERS]: Object.freeze({ [RegionId.VILLAGE]: SPRING_PLAZA }),
  [FestivalId.SUN_ARRIVAL]: Object.freeze({ [RegionId.BEACH]: SUMMER_SHORE }),
  [FestivalId.HARVEST]: Object.freeze({ [RegionId.VILLAGE]: AUTUMN_PLAZA }),
  [FestivalId.LIGHTS]: Object.freeze({
    [RegionId.VILLAGE]: WINTER_PLAZA,
    [RegionId.CANTINA]: WINTER_HALL,
  }),
});

export const INDOORS = Object.freeze({
  [FestivalId.FIRST_FLOWERS]: Object.freeze({ [SHELTER_ID]: SPRING_HALL }),
  [FestivalId.SUN_ARRIVAL]: Object.freeze({ [SHELTER_ID]: SUMMER_HALL }),
  [FestivalId.HARVEST]: Object.freeze({ [SHELTER_ID]: AUTUMN_HALL }),
  [FestivalId.LIGHTS]: Object.freeze({ [SHELTER_ID]: WINTER_HALL }),
});
