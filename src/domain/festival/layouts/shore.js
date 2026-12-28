import { Prop } from '../../props.js';
import { ActivityId, KEEPSAKE_STATION } from '../festivalIds.js';
import { FestiveProp } from '../festiveProps.js';
import { Stage, flat, swag, thing } from './pieces.js';

export const SUMMER_SHORE = Object.freeze([
  ...swag(FestiveProp.SUN_BUNTING, 36, 25),
  ...swag(FestiveProp.SUN_BUNTING, 35, 31),
  flat(FestiveProp.SAND_CANVAS, 35, 27, {
    width: 3,
    station: ActivityId.MOSAIC,
    after: FestiveProp.SAND_MOSAIC,
    stage: Stage.EARLY,
  }),
  thing(FestiveProp.REFRESHMENT_STALL, 39, 26, { width: 3, station: ActivityId.REFRESHMENTS }),
  thing(FestiveProp.KEEPSAKE_STAND, 31, 28, { station: KEEPSAKE_STATION }),
  flat(FestiveProp.STRIPED_TOWEL, 37, 33, { station: ActivityId.SUNSET }),
  flat(FestiveProp.BEACH_TOWEL, 39, 33),
  flat(FestiveProp.BEACH_TOWEL, 31, 32),
  thing(Prop.PARASOL, 35, 33),
  thing(Prop.PARASOL, 41, 33),
  thing(Prop.PARASOL, 32, 31),
]);
