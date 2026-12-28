import { FestiveProp } from '../../domain/festival/festiveProps.js';

const look = (columns, { flat = false, lift = 0 } = {}) =>
  Object.freeze({ variants: 1, columns, flat, jitter: 0, lift });

const lying = (columns) => look(columns, { flat: true });
const onWall = look(1, { flat: true, lift: 4 });

export const FESTIVE_LOOKS = Object.freeze({
  ...Object.fromEntries(Object.values(FestiveProp).map((type) => [type, look(1)])),
  [FestiveProp.FLOWER_GARLAND]: look(2),
  [FestiveProp.SUN_BUNTING]: look(2),
  [FestiveProp.HARVEST_BUNTING]: look(2),
  [FestiveProp.LIGHT_STRING]: look(2),
  [FestiveProp.ARRANGEMENT_TABLE]: look(2),
  [FestiveProp.SEED_TABLE]: look(2),
  [FestiveProp.COMMUNITY_BED]: look(2),
  [FestiveProp.PLANTED_BED]: look(2),
  [FestiveProp.PETALS]: lying(1),
  [FestiveProp.SAND_CANVAS]: lying(3),
  [FestiveProp.SAND_MOSAIC]: lying(3),
  [FestiveProp.SAND_TRAY]: look(2),
  [FestiveProp.REFRESHMENT_STALL]: look(3),
  [FestiveProp.BEACH_TOWEL]: lying(1),
  [FestiveProp.STRIPED_TOWEL]: lying(1),
  [FestiveProp.FAIR_TABLE]: look(2),
  [FestiveProp.FULL_BASKETS]: look(2),
  [FestiveProp.SHARED_TABLE]: look(3),
  [FestiveProp.LEAF_PILE]: lying(1),
  [FestiveProp.LANTERN_RACK]: look(2),
  [FestiveProp.LIT_RACK]: look(2),
  [FestiveProp.CUSHION]: lying(1),
  [FestiveProp.PRESSED_FLOWERS]: onWall,
  [FestiveProp.LEAF_WREATH]: onWall,
  [FestiveProp.SAND_JAR]: onWall,
  [FestiveProp.PAPER_LANTERN]: onWall,
});
