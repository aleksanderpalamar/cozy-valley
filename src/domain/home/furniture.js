import { Direction } from '../direction.js';
import { ItemId } from '../items.js';
import { HOME_CHEST } from '../loadConfig.js';
import { FurnitureKind, HeirloomKind } from './furnitureKinds.js';

export const Layer = Object.freeze({
  COVER: 'cover',
  FLOOR: 'floor',
  SURFACE: 'surface',
  WALL: 'wall',
});

export const Use = Object.freeze({
  SLEEP: 'sleep',
  COOK: 'cook',
  STORE: 'store',
  SIT: 'sit',
  STUDY: 'study',
});

const { DOWN, LEFT, RIGHT, UP } = Direction;
const FIXED = Object.freeze([DOWN]);
const QUARTER = Object.freeze([DOWN, RIGHT]);
const FROM_THE_SIDE = Object.freeze([RIGHT, DOWN, LEFT, UP]);
const FRONT_AND_BACK = Object.freeze([DOWN, UP]);
const AROUND = Object.freeze([DOWN, LEFT, UP, RIGHT]);

const furniture = (width, depth, weight, details = {}) =>
  Object.freeze({
    width,
    depth,
    weight,
    layer: Layer.FLOOR,
    turns: FIXED,
    use: null,
    holdsThings: false,
    storageSlots: 0,
    storageWeight: 0,
    limit: Infinity,
    materials: null,
    ...details,
  });

const costs = (materials) =>
  Object.freeze(
    Object.entries(materials).map(([itemId, quantity]) => Object.freeze({ itemId, quantity })),
  );

const { PLANK, NAILS, ROPE, FIBER, BRICK, STICK, COPPER_ORE, IRON_ORE } = ItemId;
const { COVER, SURFACE, WALL } = Layer;

export const FURNITURE = Object.freeze({
  [FurnitureKind.BED]: furniture(2, 3, 24_000, {
    use: Use.SLEEP,
    turns: AROUND,
    materials: costs({ [PLANK]: 14, [NAILS]: 6, [ROPE]: 4 }),
  }),
  [FurnitureKind.HAMMOCK]: furniture(3, 1, 5_000, {
    use: Use.SIT,
    turns: QUARTER,
    materials: costs({ [ROPE]: 6, [PLANK]: 4 }),
  }),
  [FurnitureKind.CHAIR]: furniture(1, 1, 4_000, {
    use: Use.SIT,
    turns: AROUND,
    materials: costs({ [PLANK]: 4, [NAILS]: 2 }),
  }),
  [FurnitureKind.STOOL]: furniture(1, 1, 2_500, {
    use: Use.SIT,
    materials: costs({ [PLANK]: 3, [NAILS]: 1 }),
  }),
  [FurnitureKind.BENCH]: furniture(2, 1, 7_000, {
    use: Use.SIT,
    turns: QUARTER,
    materials: costs({ [PLANK]: 6, [NAILS]: 2 }),
  }),
  [FurnitureKind.ROCKING_CHAIR]: furniture(1, 1, 6_000, {
    use: Use.SIT,
    turns: FROM_THE_SIDE,
    materials: costs({ [PLANK]: 7, [NAILS]: 4 }),
  }),
  [FurnitureKind.TABLE]: furniture(2, 1, 10_000, {
    holdsThings: true,
    turns: QUARTER,
    materials: costs({ [PLANK]: 8, [NAILS]: 4 }),
  }),
  [FurnitureKind.SIDE_TABLE]: furniture(1, 1, 4_000, {
    holdsThings: true,
    turns: FRONT_AND_BACK,
    materials: costs({ [PLANK]: 4, [NAILS]: 2 }),
  }),
  [FurnitureKind.CHEST]: furniture(1, 1, 8_000, {
    use: Use.STORE,
    turns: AROUND,
    storageSlots: HOME_CHEST.slots,
    storageWeight: HOME_CHEST.capacity,
    limit: 8,
    materials: costs({ [PLANK]: 8, [NAILS]: 2 }),
  }),
  [FurnitureKind.BOOKSHELF]: furniture(2, 1, 14_000, {
    use: Use.STUDY,
    turns: AROUND,
    materials: costs({ [PLANK]: 12, [NAILS]: 4 }),
  }),
  [FurnitureKind.WARDROBE]: furniture(2, 1, 20_000, {
    turns: AROUND,
    materials: costs({ [PLANK]: 16, [NAILS]: 6 }),
  }),
  [FurnitureKind.WALL_SHELF]: furniture(2, 1, 2_500, {
    layer: WALL,
    materials: costs({ [PLANK]: 3, [NAILS]: 2 }),
  }),
  [FurnitureKind.FLOOR_LAMP]: furniture(1, 1, 4_000, {
    materials: costs({ [PLANK]: 2, [IRON_ORE]: 1, [ROPE]: 1 }),
  }),
  [FurnitureKind.TABLE_LAMP]: furniture(1, 1, 1_200, {
    layer: SURFACE,
    materials: costs({ [COPPER_ORE]: 1, [ROPE]: 1 }),
  }),
  [FurnitureKind.RUG]: furniture(4, 3, 5_000, {
    layer: COVER,
    turns: QUARTER,
    materials: costs({ [ROPE]: 8, [FIBER]: 10 }),
  }),
  [FurnitureKind.PATCHWORK_RUG]: furniture(3, 2, 2_500, {
    layer: COVER,
    turns: QUARTER,
    materials: costs({ [ROPE]: 2, [FIBER]: 14 }),
  }),
  [FurnitureKind.STRAW_MAT]: furniture(2, 1, 800, {
    layer: COVER,
    turns: QUARTER,
    materials: costs({ [FIBER]: 8 }),
  }),
  [FurnitureKind.PAINTING]: furniture(1, 1, 1_000, {
    layer: WALL,
    materials: costs({ [PLANK]: 2, [FIBER]: 4 }),
  }),
  [FurnitureKind.EMBROIDERY]: furniture(1, 1, 300, {
    layer: WALL,
    materials: costs({ [FIBER]: 8 }),
  }),
  [FurnitureKind.HOUSE_PLANT]: furniture(1, 1, 3_000, {
    materials: costs({ [BRICK]: 1, [FIBER]: 3 }),
  }),
  [FurnitureKind.CLAY_FILTER]: furniture(1, 1, 5_000, {
    turns: AROUND,
    materials: costs({ [BRICK]: 3, [PLANK]: 2 }),
  }),
  [FurnitureKind.CLAY_VASE]: furniture(1, 1, 900, {
    layer: SURFACE,
    materials: costs({ [BRICK]: 1, [FIBER]: 2 }),
  }),
  [FurnitureKind.CLAY_JUG]: furniture(1, 1, 1_100, {
    layer: SURFACE,
    materials: costs({ [BRICK]: 1 }),
  }),
  [FurnitureKind.BASKET]: furniture(1, 1, 900, {
    materials: costs({ [STICK]: 4, [FIBER]: 8 }),
  }),
  [HeirloomKind.STOVE]: furniture(2, 1, 40_000, { use: Use.COOK, turns: AROUND }),
  [HeirloomKind.DRESSER]: furniture(2, 1, 22_000, { turns: AROUND }),
});

export const isFurniture = (kind) => Object.hasOwn(FURNITURE, kind);

export const isFurnitureItem = (itemId) => isFurniture(itemId) && FURNITURE[itemId].materials !== null;

const isSideways = (facing) => facing === LEFT || facing === RIGHT;

export const sizeOf = ({ kind, facing }) => {
  const { width, depth } = FURNITURE[kind];
  return isSideways(facing) ? { width: depth, depth: width } : { width, depth };
};

export const footprintOf = (piece) => {
  const { width, depth } = sizeOf(piece);
  return Array.from({ length: width * depth }, (_, index) => ({
    column: piece.column + (index % width),
    row: piece.row - Math.floor(index / width),
  }));
};

export const isSolidPiece = ({ kind }) => FURNITURE[kind].layer === Layer.FLOOR;

export const nextFacing = ({ kind, facing }) => {
  const { turns } = FURNITURE[kind];
  return turns[(turns.indexOf(facing) + 1) % turns.length];
};
