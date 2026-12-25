import { ItemId } from './items.js';
import { HOME_CHEST } from './loadConfig.js';
import { Prop } from './props.js';
import { RegionId } from './regionIds.js';

export const StructureKind = Object.freeze({
  FENCE: 'fence',
  GATE: 'gate',
  CHEST: 'chest',
  SHED: 'shed',
  COOP: 'coop',
});

const items = (itemId, quantity) => Object.freeze({ itemId, quantity });

const structure = ({
  prop,
  materials,
  width = 1,
  depth = 1,
  isSolid = true,
  coins = 0,
  limit = Infinity,
  strikes = 1,
  interiorId = null,
  doorColumn = null,
  storageSlots = 0,
  storageWeight = 0,
  stalls = 0,
  troughSize = 0,
}) =>
  Object.freeze({
    prop,
    materials: Object.freeze(materials),
    width,
    depth,
    isSolid,
    coins,
    limit,
    strikes,
    interiorId,
    doorColumn,
    storageSlots,
    storageWeight,
    stalls,
    troughSize,
  });

export const STRUCTURES = Object.freeze({
  [StructureKind.FENCE]: structure({ prop: Prop.FENCE, materials: [items(ItemId.PLANK, 1)] }),
  [StructureKind.GATE]: structure({
    prop: Prop.GATE,
    materials: [items(ItemId.PLANK, 2)],
    isSolid: false,
  }),
  [StructureKind.CHEST]: structure({
    prop: Prop.CHEST,
    materials: [items(ItemId.PLANK, 8), items(ItemId.NAILS, 2)],
    limit: 12,
    strikes: 2,
    storageSlots: HOME_CHEST.slots,
    storageWeight: HOME_CHEST.capacity,
  }),
  [StructureKind.SHED]: structure({
    prop: Prop.SHED,
    materials: [items(ItemId.PLANK, 20), items(ItemId.BRICK, 8), items(ItemId.NAILS, 4)],
    coins: 120,
    width: 6,
    depth: 3,
    limit: 3,
    strikes: 6,
    interiorId: RegionId.SHED,
    doorColumn: 2,
    storageSlots: 24,
    storageWeight: 400_000,
  }),
  [StructureKind.COOP]: structure({
    prop: Prop.COOP,
    materials: [items(ItemId.PLANK, 14), items(ItemId.BRICK, 4), items(ItemId.ROPE, 2)],
    coins: 80,
    width: 4,
    depth: 3,
    limit: 3,
    strikes: 6,
    interiorId: RegionId.COOP,
    doorColumn: 1,
    stalls: 4,
    troughSize: 12,
  }),
});

export const coveredTiles = ({ kind, column, row }) => {
  const { width, depth } = STRUCTURES[kind];
  return Array.from({ length: width * depth }, (_, index) => ({
    column: column + (index % width),
    row: row - Math.floor(index / width),
  }));
};

export const doorstepTiles = ({ kind, column, row }) => {
  const { doorColumn } = STRUCTURES[kind];
  if (doorColumn === null) return [];
  return [0, 1].map((step) => ({ column: column + doorColumn + step, row: row + 1 }));
};
