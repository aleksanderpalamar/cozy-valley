import { TextureKey } from '../assets.js';
import { SHAPE_COUNT, resolveShape } from '../domain/autotile.js';
import { TILE_SIZE, Terrain } from '../domain/terrain.js';
import { pickVariant } from '../domain/variation.js';
import { Depth } from './depth.js';

const NO_TILE = -1;
const SOLID_TILE = 0;
const GRASS_VARIANTS = Object.freeze([0, 0, 0, 1, 1, 2, 3, 4, 5]);
const SHEET_ROWS = Object.freeze([
  [Terrain.MEADOW, 1],
  [Terrain.PATH, 2],
  [Terrain.SOIL, 5],
  [Terrain.WATER, 4],
]);

const createLayer = (scene, data) => {
  const tilemap = scene.make.tilemap({ data, tileWidth: TILE_SIZE, tileHeight: TILE_SIZE });
  return tilemap
    .createLayer(0, tilemap.addTilesetImage(TextureKey.TERRAIN), 0, 0)
    .setDepth(Depth.TERRAIN);
};

const grassTiles = (map) =>
  map.terrain.map((tiles, row) =>
    tiles.map((_, column) => GRASS_VARIANTS[pickVariant(column, row, GRASS_VARIANTS.length)]),
  );

const shapedTiles = (map, terrain, sheetRow) => {
  const belongs = (column, row) => (map.terrain[row]?.[column] ?? terrain) === terrain;
  return map.terrain.map((tiles, row) =>
    tiles.map((tile, column) =>
      tile === terrain ? sheetRow * SHAPE_COUNT + resolveShape(belongs, column, row) : NO_TILE,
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
  SHEET_ROWS.forEach(([terrain, sheetRow]) =>
    createLayer(scene, shapedTiles(map, terrain, sheetRow)),
  );
};

export const createCollisionLayer = (scene, map) => {
  const data = map.solid.map((cells) => cells.map((solid) => (solid ? SOLID_TILE : NO_TILE)));
  return createLayer(scene, data).setCollision(SOLID_TILE).setVisible(false);
};
