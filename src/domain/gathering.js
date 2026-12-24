import { ItemId } from './items.js';
import { Prop } from './props.js';
import { TILE_SIZE } from './terrain.js';

const MINUTE_MS = 60_000;

const gatherable = (itemId, minutes) => Object.freeze({ itemId, respawnMs: minutes * MINUTE_MS });

export const GATHERABLES = Object.freeze({
  [Prop.SHELL]: gatherable(ItemId.SHELL, 4),
  [Prop.SEA_LAVENDER]: gatherable(ItemId.SEA_LAVENDER, 5),
  [Prop.GLOW_CAP]: gatherable(ItemId.GLOW_CAP, 5),
  [Prop.DEW_CRYSTAL]: gatherable(ItemId.DEW_CRYSTAL, 10),
  [Prop.TWIG]: gatherable(ItemId.STICK, 3),
  [Prop.PEBBLES]: gatherable(ItemId.STONE, 3),
  [Prop.FIBER_GRASS]: gatherable(ItemId.FIBER, 3),
});

export const toSpotId = (regionId, { column, row }) => `${regionId}:${column},${row}`;

export const findGatherSpots = (regionId, map) =>
  map.props
    .filter(({ type }) => type in GATHERABLES)
    .map(({ type, column, row }) => ({
      spotId: toSpotId(regionId, { column, row }),
      prop: type,
      column,
      row,
      x: (column + 0.5) * TILE_SIZE,
      y: (row + 0.5) * TILE_SIZE,
      ...GATHERABLES[type],
    }));
