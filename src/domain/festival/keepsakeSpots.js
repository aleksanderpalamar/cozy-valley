import { FestivalId } from './festivalIds.js';

const spot = (column, row) => Object.freeze({ column, row });

export const KEEPSAKE_SPOTS = Object.freeze({
  [FestivalId.FIRST_FLOWERS]: spot(17, 10),
  [FestivalId.SUN_ARRIVAL]: spot(18, 10),
  [FestivalId.HARVEST]: spot(23, 10),
  [FestivalId.LIGHTS]: spot(27, 10),
});

export const KEEPSAKE_TILES = Object.freeze(Object.values(KEEPSAKE_SPOTS));
