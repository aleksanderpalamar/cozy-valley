import { TextureKey } from '../assets.js';
import { SHAPE_COUNT, resolveShape } from '../domain/autotile.js';
import { TILE_SIZE, Terrain } from '../domain/terrain.js';
import { pickVariant } from '../domain/variation.js';
import { Depth } from './depth.js';

export const NO_TILE = -1;
const SOLID_TILE = 0;
const GRASS_VARIANTS = Object.freeze([0, 0, 0, 1, 1, 2, 3, 4, 5]);
const SHEET_ROWS = Object.freeze([
  Object.freeze({ terrains: [Terrain.MEADOW], sheetRow: 1 }),
  Object.freeze({ terrains: [Terrain.PATH, Terrain.COBBLE], sheetRow: 2 }),
  Object.freeze({ terrains: [Terrain.COBBLE], sheetRow: 7 }),
  Object.freeze({ terrains: [Terrain.SOIL], sheetRow: 5 }),
  Object.freeze({ terrains: [Terrain.WATER], sheetRow: 4 }),
]);

export const createLayer = (scene, data, textureKey = TextureKey.TERRAIN) => {
  const tilemap = scene.make.tilemap({ data, tileWidth: TILE_SIZE, tileHeight: TILE_SIZE });
  return tilemap
    .createLayer(0, tilemap.addTilesetImage(textureKey), 0, 0)
    .setDepth(Depth.TERRAIN);
};

const grassTiles = (map) =>
  map.terrain.map((tiles, row) =>
    tiles.map((_, column) => GRASS_VARIANTS[pickVariant(column, row, GRASS_VARIANTS.length)]),
  );

const shapedTiles = (map, { terrains, sheetRow }) => {
  const belongs = (column, row) =>
    terrains.includes(map.terrain[row]?.[column] ?? terrains[0]);
  return map.terrain.map((tiles, row) =>
    tiles.map((tile, column) =>
      terrains.includes(tile) ? sheetRow * SHAPE_COUNT + resolveShape(belongs, column, row) : NO_TILE,
    ),
  );
};

export const createEmptyLayer = (scene, map) =>
  createLayer(
    scene,
    map.terrain.map((tiles) => tiles.map(() => NO_TILE)),
  );

export const createTerrainLayers = (scene, map) => {
  createLayer(scene, grassTiles(map));
  SHEET_ROWS.forEach((sheet) => createLayer(scene, shapedTiles(map, sheet)));
};

export const createCollisionLayer = (scene, map) => {
  const data = map.solid.map((cells) => cells.map((solid) => (solid ? SOLID_TILE : NO_TILE)));
  return createLayer(scene, data).setCollision(SOLID_TILE).setVisible(false);
};
