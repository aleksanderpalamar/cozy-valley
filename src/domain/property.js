import { Prop } from './props.js';
import { RegionId } from './regionIds.js';
import { Terrain } from './terrain.js';
import { isSameTile, isWithin } from './tiles.js';

export const PROPERTY_ID = RegionId.FARM;

export const PROPERTY_AREA = Object.freeze({ left: 2, top: 2, right: 44, bottom: 33 });
const DECORATIONS = Object.freeze([Prop.FLOWERS, Prop.TALL_GRASS]);
const OPEN_TERRAINS = Object.freeze([Terrain.GRASS, Terrain.MEADOW]);

export const isDecoration = ({ type }) => DECORATIONS.includes(type);

export const isOnProperty = (regionId, tile) =>
  regionId === PROPERTY_ID && isWithin(PROPERTY_AREA, tile);

const isFree = (map, { column, row }) => map.solid[row]?.[column] === false;

const isFarmland = (regionId, terrain, tile) =>
  terrain === Terrain.SOIL ||
  (OPEN_TERRAINS.includes(terrain) && isOnProperty(regionId, tile));

export const createArableCheck = (regionId, map, isTaken = () => false) => (tile) =>
  regionId === PROPERTY_ID &&
  isFree(map, tile) &&
  isFarmland(regionId, map.terrain[tile.row][tile.column], tile) &&
  !map.props.some((prop) => isSameTile(prop, tile) && !isDecoration(prop) && !isTaken(prop));
