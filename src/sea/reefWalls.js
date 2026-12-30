import { TextureKey } from '../assets.js';
import { Terrain } from '../domain/terrain.js';
import { pickVariant } from '../domain/variation.js';
import { NO_TILE, createLayer } from '../scenes/terrainLayers.js';
import { WALL_VARIANTS, WallPart, wallTile } from './art/reefWall.js';

const isOpenAt = ({ terrain }, column, row) => {
  const tile = terrain[row]?.[column];
  return tile !== undefined && tile !== Terrain.ROCK;
};

export const wallPartAt = (map, column, row) => {
  if (map.terrain[row][column] !== Terrain.ROCK) return null;
  if (isOpenAt(map, column, row + 1)) return WallPart.FACE;
  return isOpenAt(map, column, row - 1) ? WallPart.CREST : WallPart.TOP;
};

export const createReefWalls = (scene, map) => {
  const tiles = map.terrain.map((cells, row) =>
    cells.map((_, column) => {
      const part = wallPartAt(map, column, row);
      return part === null ? NO_TILE : wallTile(part, pickVariant(column, row, WALL_VARIANTS));
    }),
  );
  createLayer(scene, tiles, TextureKey.REEF_WALL);
};
