import { FurnitureKind } from '../home/furnitureKinds.js';
import { AnnexProp } from '../home/residences.js';
import { Prop } from '../props.js';

const body = (columns, width, depth, height, opening = 0) =>
  Object.freeze({ columns, width, depth, height, opening });

const BUILDING = body(6, 94, 58, 90);
const ANNEX = body(3, 46, 40, 60);
const TRUNK = body(1, 7, 5, 46);
const THIN = body(1, 5, 4, 12);
const POST = body(1, 5, 4, 8);
const BOULDER = body(1, 13, 8, 13);
const STONE = body(1, 11, 5, 15);
const VEIN = body(1, 14, 9, 18);
const TALL_CASE = body(2, 32, 11, 42);
const BIG_ROCK = body(1, 13, 8, 30);

const BODIES = Object.freeze({
  [Prop.HOUSE]: BUILDING,
  [Prop.SHOP]: BUILDING,
  [Prop.ROSE_COTTAGE]: BUILDING,
  [Prop.TEAL_COTTAGE]: BUILDING,
  [Prop.SLATE_COTTAGE]: BUILDING,
  [Prop.LILAC_COTTAGE]: BUILDING,
  [Prop.SHED]: body(6, 92, 44, 80),
  [Prop.COOP]: body(4, 60, 42, 60),
  [AnnexProp.KITCHEN]: ANNEX,
  [AnnexProp.BEDROOM]: ANNEX,
  [Prop.LIGHTHOUSE]: body(4, 50, 26, 120),
  [Prop.BELL_TOWER]: body(3, 44, 14, 70),
  [Prop.TENT]: body(3, 42, 20, 36),
  [Prop.TREE]: TRUNK,
  [Prop.FOREST]: TRUNK,
  [Prop.IPE_TREE]: TRUNK,
  [Prop.PALM]: TRUNK,
  [Prop.ARAUCARIA]: TRUNK,
  [Prop.CANOPY_TREE]: TRUNK,
  [Prop.IMBUIA]: body(1, 12, 6, 50),
  [Prop.GREAT_IMBUIA]: body(3, 32, 10, 60),
  [Prop.TREE_FERN]: body(1, 6, 4, 24),
  [Prop.YERBA_MATE]: body(1, 14, 6, 22),
  [Prop.REST_STONE]: body(1, 12, 6, 26),
  [Prop.RING_STONE]: body(1, 13, 7, 30),
  [Prop.LEANING_STONE]: body(1, 14, 7, 22),
  [Prop.GRINDING_STONE]: BOULDER,
  [Prop.CAIRN]: BOULDER,
  [Prop.LOG_SEAT]: body(2, 28, 8, 11),
  [Prop.STUMP]: body(1, 12, 6, 10),
  [Prop.BUSH]: body(1, 16, 7, 12),
  [Prop.FENCE]: POST,
  [Prop.GATE]: body(1, 16, 4, 12, 12),
  [Prop.GATE_POST]: body(1, 10, 7, 30),
  [Prop.LOW_WALL]: body(1, 16, 7, 12),
  [Prop.FAMILY_WALL]: body(2, 32, 8, 28),
  [Prop.OLD_HEADSTONE]: STONE,
  [Prop.ROUND_HEADSTONE]: STONE,
  [Prop.NEW_HEADSTONE]: STONE,
  [Prop.STANDING_STONE]: body(1, 11, 7, 30),
  [Prop.STONE_CHAIR]: STONE,
  [Prop.ROCK]: BOULDER,
  [Prop.RUBBLE]: BOULDER,
  [Prop.STALAGMITE]: body(1, 10, 6, 26),
  [Prop.STONE_PILLAR]: body(1, 13, 9, 46),
  [Prop.FLOWSTONE]: body(2, 28, 9, 24),
  [Prop.ORE_CART]: body(2, 26, 9, 16),
  [Prop.ORE]: VEIN,
  [Prop.IRON_VEIN]: VEIN,
  [Prop.QUARTZ_VEIN]: VEIN,
  [Prop.ROSE_QUARTZ_VEIN]: VEIN,
  [Prop.AMETHYST_VEIN]: VEIN,
  [Prop.SILVER_VEIN]: VEIN,
  [Prop.TOURMALINE_VEIN]: VEIN,
  [Prop.GOLD_VEIN]: VEIN,
  [Prop.TOPAZ_VEIN]: VEIN,
  [Prop.CARVED_SLAB]: BIG_ROCK,
  [Prop.COLUMN]: body(1, 12, 7, 44),
  [Prop.OBELISK]: body(1, 13, 8, 46),
  [Prop.STATUE]: body(1, 15, 8, 42),
  [Prop.MURAL]: body(3, 46, 8, 34),
  [Prop.EMPTY_BASE]: body(3, 44, 12, 18),
  [Prop.RUIN_WALL]: body(1, 16, 8, 24),
  [Prop.ARCH]: body(4, 60, 10, 60, 32),
  [Prop.CAVE_MOUTH]: body(3, 46, 10, 44, 22),
  [Prop.WELL]: body(2, 28, 13, 18),
  [Prop.FOUNTAIN]: body(3, 44, 24, 16),
  [Prop.STALL]: body(3, 44, 12, 18),
  [Prop.BOAT]: body(3, 44, 12, 16),
  [Prop.NET_RACK]: body(2, 28, 4, 10),
  [Prop.DRIFTWOOD]: body(2, 28, 6, 8),
  [Prop.NOTICE_BOARD]: body(2, 30, 4, 12),
  [Prop.LAMP]: POST,
  [Prop.IRON_LAMP]: POST,
  [Prop.GARDEN_LANTERN]: POST,
  [Prop.CAVE_LAMP]: POST,
  [Prop.FLOOR_LAMP]: POST,
  [Prop.BRAZIER]: THIN,
  [Prop.SIGN]: THIN,
  [Prop.MAILBOX]: THIN,
  [Prop.SPYGLASS]: THIN,
  [Prop.PARASOL]: THIN,
  [Prop.SCARECROW]: THIN,
  [Prop.FIREPLACE]: body(3, 46, 12, 48),
  [Prop.STOVE]: body(2, 30, 12, 28),
  [Prop.DRESSER]: body(2, 32, 11, 24),
  [Prop.BOOKSHELF]: TALL_CASE,
  [Prop.PANTRY_SHELF]: TALL_CASE,
  [Prop.MAIL_SHELF]: TALL_CASE,
  [Prop.COUNTER]: body(3, 48, 12, 18),
  [Prop.WORKBENCH]: body(3, 46, 10, 14),
  [Prop.LETTER_DESK]: body(2, 32, 10, 14),
  [Prop.FLOWER_TABLE]: body(2, 32, 10, 14),
  [Prop.TABLE]: body(2, 30, 11, 12),
  [Prop.BED]: body(2, 32, 44, 12),
  [Prop.WOOD_PILE]: body(2, 32, 11, 22),
  [Prop.TROUGH]: body(3, 46, 8, 10),
  [Prop.NEST]: body(2, 30, 10, 8),
  [Prop.GREAT_LENS]: body(4, 40, 14, 10),
  [Prop.WEED_THICKET]: body(1, 16, 9, 14),
  [FurnitureKind.WARDROBE]: body(2, 32, 12, 46),
  [FurnitureKind.HAMMOCK]: body(3, 44, 5, 8),
  [FurnitureKind.BENCH]: body(2, 30, 6, 8),
});

const EVERYDAY = body(1, 12, 6, 12);

export const bodyOf = (type) => BODIES[type] ?? EVERYDAY;

export const isKnownBody = (type) => type in BODIES;
