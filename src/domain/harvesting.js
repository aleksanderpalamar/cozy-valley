import { inDeepLevels } from './cave/caveLevels.js';
import { DEEP_RENEWAL_MS, DEPOSITS } from './cave/deposits.js';
import { FailureReason, failure } from './failureReason.js';
import { toSpotId } from './gathering.js';
import { ItemId } from './items.js';
import { checkLesson } from './library/learning.js';
import { pickUp } from './load.js';
import { isOnProperty } from './property.js';
import { Prop } from './props.js';
import { RegionId } from './regionIds.js';
import { regionMapOf } from './regionMaps.js';
import { isSameTile, isWithin } from './tiles.js';
import { GAME_HOUR } from './time/timeConfig.js';
import { isWeed, tendTiles } from './wilds.js';

const REGROWTH_MS = 6 * GAME_HOUR;
const FOREST_REGROWTH_MS = 48 * GAME_HOUR;
const ANYWHERE = Object.freeze({ left: 0, top: 0, right: Infinity, bottom: Infinity });
const place = (area, renewalMs) => Object.freeze({ area, renewalMs });
const HARVEST_AREAS = Object.freeze({
  [RegionId.ROAD]: place(Object.freeze({ left: 49, top: 3, right: 76, bottom: 13 }), REGROWTH_MS),
  [RegionId.CAVE]: place(ANYWHERE, REGROWTH_MS),
  [RegionId.FOREST]: place(ANYWHERE, FOREST_REGROWTH_MS),
  ...inDeepLevels(place(ANYWHERE, DEEP_RENEWAL_MS)),
});

const items = (itemId, quantity) => Object.freeze({ itemId, quantity });

const node = (tool, strikes, ...yields) =>
  Object.freeze({ tool, strikes, yields: Object.freeze(yields) });

export const HARVESTABLES = Object.freeze({
  [Prop.TREE]: node(ItemId.AXE, 4, items(ItemId.WOOD, 4), items(ItemId.STICK, 1)),
  [Prop.STUMP]: node(ItemId.AXE, 2, items(ItemId.WOOD, 2)),
  [Prop.BUSH]: node(ItemId.AXE, 2, items(ItemId.STICK, 2), items(ItemId.FIBER, 1)),
  [Prop.FENCE]: node(ItemId.AXE, 1, items(ItemId.PLANK, 1)),
  [Prop.WEED_SPROUTS]: node(ItemId.HOE, 1),
  [Prop.WEED_GRASS]: node(ItemId.HOE, 1),
  [Prop.WEED_DENSE]: node(ItemId.HOE, 1, items(ItemId.FIBER, 1)),
  [Prop.WEED_THICKET]: node(ItemId.AXE, 2, items(ItemId.FIBER, 1), items(ItemId.STICK, 1)),
  [Prop.ROCK]: node(ItemId.PICKAXE, 3, items(ItemId.STONE, 4)),
  [Prop.ORE]: node(ItemId.PICKAXE, 4, items(ItemId.COPPER_ORE, 2), items(ItemId.STONE, 1)),
  ...DEPOSITS,
});

const PROTECTED_BY_TOOL = Object.freeze({
  [Prop.FOREST]: ItemId.AXE,
  [Prop.ARAUCARIA]: ItemId.AXE,
  [Prop.CANOPY_TREE]: ItemId.AXE,
  [Prop.IMBUIA]: ItemId.AXE,
  [Prop.GREAT_IMBUIA]: ItemId.AXE,
  [Prop.TREE_FERN]: ItemId.AXE,
  [Prop.YERBA_MATE]: ItemId.AXE,
});
const NEEDS = Object.freeze({
  [ItemId.HOE]: FailureReason.NEEDS_HOE,
  [ItemId.AXE]: FailureReason.NEEDS_AXE,
  [ItemId.PICKAXE]: FailureReason.NEEDS_PICKAXE,
});

const isInHarvestArea = (regionId, tile) =>
  isOnProperty(regionId, tile) ||
  (regionId in HARVEST_AREAS && isWithin(HARVEST_AREAS[regionId].area, tile));

export const parseSpotId = (spotId) => {
  const [regionId, position = ''] = spotId.split(':');
  const [column, row] = position.split(',').map(Number);
  return { regionId, tile: { column, row } };
};

export const isHarvestNode = (spotId) => {
  const { regionId, tile } = parseSpotId(spotId);
  if (!Object.values(RegionId).includes(regionId)) return false;
  return (
    isInHarvestArea(regionId, tile) &&
    regionMapOf(regionId).props.some((prop) => prop.type in HARVESTABLES && isSameTile(prop, tile))
  );
};

const findStandingProp = (map, target) =>
  map.props.find((prop) => !prop.buildingId && isSameTile(prop, target)) ?? null;

const renewalOf = (regionId, prop) => {
  if (isOnProperty(regionId, prop)) return null;
  const { renewalMs = HARVEST_AREAS[regionId].renewalMs } = HARVESTABLES[prop.type];
  return renewalMs;
};

const removeProp = ({ land }, regionId, prop) => {
  if (isWeed(prop)) return land;
  const renewal = renewalOf(regionId, prop);
  return { ...land, cleared: { ...land.cleared, [toSpotId(regionId, prop)]: renewal } };
};

const clear = (state, regionId, prop, yields) => {
  const addition = pickUp(state, yields);
  if (!addition.ok) return addition;
  const { inventory } = addition;
  const land = removeProp(state, regionId, prop);
  const wilds = isOnProperty(regionId, prop) ? tendTiles(state, [prop]) : state.wilds;
  return { ok: true, state: { ...state, inventory, land, wilds } };
};

export const strikeNode = (state, { regionId, map, target, itemId, strikes }) => {
  const prop = findStandingProp(map, target);
  if (prop === null) return null;
  const { tool, strikes: required, yields, lessonId = null } = HARVESTABLES[prop.type] ?? {
    tool: PROTECTED_BY_TOOL[prop.type],
  };
  const isHarvestable = yields !== undefined && isInHarvestArea(regionId, target);
  if (!isHarvestable) return tool && tool === itemId ? failure(FailureReason.PROTECTED) : null;
  if (itemId !== tool) return failure(NEEDS[tool]);
  const lesson = checkLesson(state, lessonId);
  if (!lesson.ok) return lesson;

  const remaining = Math.max(0, required - strikes - 1);
  const result = clear(state, regionId, prop, yields);
  if (!result.ok) return result;
  return { ...result, state: remaining > 0 ? state : result.state, prop, tool, remaining, yields };
};
