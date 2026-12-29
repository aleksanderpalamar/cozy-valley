import { ItemId } from './items.js';
import { Prop } from './props.js';
import { TILE_SIZE } from './terrain.js';
import { Season } from './time/calendar.js';
import { GAME_HOUR } from './time/timeConfig.js';

const FORAGE = Object.freeze({
  [Season.SPRING]: ItemId.HONEY_BLOSSOM,
  [Season.SUMMER]: ItemId.WILD_BERRY,
  [Season.AUTUMN]: ItemId.GOLDEN_CAP,
  [Season.WINTER]: ItemId.PINE_NUT,
});

const FALLEN_CONES = Object.freeze({
  [Season.SPRING]: ItemId.STICK,
  [Season.SUMMER]: ItemId.STICK,
  [Season.AUTUMN]: ItemId.PINE_NUT,
  [Season.WINTER]: ItemId.PINE_NUT,
});

const gatherable = (itemId, hours, seasonalItems = null) =>
  Object.freeze({ itemId, respawnMs: hours * GAME_HOUR, seasonalItems });

export const GATHERABLES = Object.freeze({
  [Prop.SHELL]: gatherable(ItemId.SHELL, 4),
  [Prop.SEA_LAVENDER]: gatherable(ItemId.SEA_LAVENDER, 5),
  [Prop.GLOW_CAP]: gatherable(ItemId.GLOW_CAP, 5),
  [Prop.DEW_CRYSTAL]: gatherable(ItemId.DEW_CRYSTAL, 10),
  [Prop.TWIG]: gatherable(ItemId.STICK, 3),
  [Prop.PEBBLES]: gatherable(ItemId.STONE, 3),
  [Prop.FIBER_GRASS]: gatherable(ItemId.FIBER, 3),
  [Prop.MUSHROOM]: gatherable(FORAGE[Season.AUTUMN], 24, FORAGE),
  [Prop.PINE_CONE]: gatherable(ItemId.PINE_NUT, 24, FALLEN_CONES),
});

export const yieldOf = ({ itemId, seasonalItems }, season) => seasonalItems?.[season] ?? itemId;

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
