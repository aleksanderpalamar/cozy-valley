import { isOpenAir } from '../climate/shelter.js';
import { livingMapOf } from '../home/homeMap.js';
import { Layer } from '../home/furniture.js';
import { FEET_CENTER_OFFSET_Y } from '../location.js';
import { plotKey } from '../plots.js';
import { PROPERTY_ID } from '../property.js';
import { Prop } from '../props.js';
import { regionMapOf } from '../regionMaps.js';
import { TILE_SIZE, Terrain } from '../terrain.js';
import { isSameTile, isWithin } from '../tiles.js';
import { Season, seasonOf } from '../time/calendar.js';
import { SoundCue } from './soundCues.js';

const { STEP_GRASS, STEP_DIRT, STEP_TILLED, STEP_STONE, STEP_WOOD, STEP_SAND, STEP_SNOW, STEP_RUG, STEP_LEAVES } =
  SoundCue;

const HALF_TILE = 0.5;
const RUG_SIZE = Object.freeze({ width: 4, depth: 3 });

const TERRAIN_STEPS = Object.freeze({
  [Terrain.GRASS]: STEP_GRASS,
  [Terrain.MEADOW]: STEP_GRASS,
  [Terrain.PATH]: STEP_DIRT,
  [Terrain.SOIL]: STEP_DIRT,
  [Terrain.SAND]: STEP_SAND,
  [Terrain.COBBLE]: STEP_STONE,
  [Terrain.FLAGSTONE]: STEP_STONE,
  [Terrain.CAVE_FLOOR]: STEP_STONE,
  [Terrain.FLOOR]: STEP_WOOD,
  [Terrain.WATER]: STEP_WOOD,
  [Terrain.SEA]: STEP_WOOD,
});

const PROP_STEPS = Object.freeze({
  [Prop.STEPPING_STONE]: STEP_STONE,
  [Prop.LEAF_LITTER]: STEP_LEAVES,
  [Prop.FERN]: STEP_LEAVES,
});

const SNOWY = Object.freeze([Terrain.GRASS, Terrain.MEADOW]);

export const feetOf = ({ column, row }) => ({ column, row: row + FEET_CENTER_OFFSET_Y / TILE_SIZE });

export const tileOf = ({ column, row }) => ({
  column: Math.floor(column + HALF_TILE),
  row: Math.floor(row + HALF_TILE),
});

const rugAreaOf = ({ column, row, size = RUG_SIZE }) => ({
  left: column,
  right: column + size.width - 1,
  top: row - size.depth + 1,
  bottom: row,
});

const isRug = ({ type, layer }) => type === Prop.RUG || layer === Layer.COVER;

const isOnRug = ({ props }, tile) =>
  props.some((prop) => isRug(prop) && isWithin(rugAreaOf(prop), tile));

const isTilled = ({ plots }, regionId, tile) =>
  regionId === PROPERTY_ID && plots.has(plotKey(tile));

const isSnowy = (state, regionId, terrain) =>
  SNOWY.includes(terrain) && isOpenAir(regionId) && seasonOf(state) === Season.WINTER;

const coverOf = ({ props }, tile) =>
  props.find((prop) => prop.type in PROP_STEPS && isSameTile(prop, tile))?.type;

export const stepCueAt = (state, regionId, feet) => {
  const map = livingMapOf(state, regionId);
  const tile = tileOf(feet);
  const terrain = map?.terrain[tile.row]?.[tile.column];
  if (terrain === undefined) return STEP_DIRT;
  if (isTilled(state, regionId, tile)) return STEP_TILLED;
  if (isSnowy(state, regionId, terrain)) return STEP_SNOW;
  if (terrain === Terrain.FLOOR && isOnRug(map, tile)) return STEP_RUG;
  return PROP_STEPS[coverOf(map, tile)] ?? TERRAIN_STEPS[terrain] ?? STEP_DIRT;
};

export const findPropAt = (regionId, tile) =>
  regionMapOf(regionId)?.props.find((prop) => isSameTile(prop, tile)) ?? null;
