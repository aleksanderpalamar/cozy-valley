import { TextureKey } from '../assets.js';
import { SHAPE_COUNT, resolveShape } from '../domain/autotile.js';
import { Ground } from '../domain/regionIds.js';
import { TILE_SIZE, Terrain } from '../domain/terrain.js';
import { pickVariant } from '../domain/variation.js';
import { Depth } from './depth.js';

export const NO_TILE = -1;
const SOLID_TILE = 0;
const GRASS_VARIANTS = Object.freeze([0, 0, 0, 1, 1, 2, 3, 4, 5]);
const ROCK_VARIANTS = Object.freeze([658, 658, 658, 659, 659, 660, 661, 662, 663]);
const GROUND_VARIANTS = Object.freeze({
  [Ground.GRASS]: GRASS_VARIANTS,
  [Ground.ROCK]: ROCK_VARIANTS,
});
const SHEET_ROWS = Object.freeze([
  Object.freeze({ terrains: [Terrain.MEADOW], sheetRow: 1 }),
  Object.freeze({ terrains: [Terrain.PATH, Terrain.COBBLE], sheetRow: 2 }),
  Object.freeze({ terrains: [Terrain.COBBLE], sheetRow: 7 }),
  Object.freeze({ terrains: [Terrain.SOIL], sheetRow: 5 }),
  Object.freeze({ terrains: [Terrain.WATER], sheetRow: 4 }),
  Object.freeze({ terrains: [Terrain.SAND, Terrain.SEA], sheetRow: 8 }),
  Object.freeze({ terrains: [Terrain.SEA], sheetRow: 9 }),
  Object.freeze({ terrains: [Terrain.FLAGSTONE], sheetRow: 10 }),
  Object.freeze({ terrains: [Terrain.CAVE_FLOOR, Terrain.CAVE_WATER], sheetRow: 11 }),
  Object.freeze({ terrains: [Terrain.CAVE_WATER], sheetRow: 12 }),
  Object.freeze({ terrains: [Terrain.CLIFF], sheetRow: 13 }),
]);

export const createLayer = (scene, data, textureKey = TextureKey.TERRAIN) => {
  const tilemap = scene.make.tilemap({ data, tileWidth: TILE_SIZE, tileHeight: TILE_SIZE });
  return tilemap
    .createLayer(0, tilemap.addTilesetImage(textureKey), 0, 0)
    .setDepth(Depth.TERRAIN);
};

const groundTiles = (map, variants) =>
  map.terrain.map((tiles, row) =>
    tiles.map((_, column) => variants[pickVariant(column, row, variants.length)]),
  );

const occursIn = (map) => {
  const present = new Set(map.terrain.flat());
  return ({ terrains }) => terrains.some((terrain) => present.has(terrain));
};

const shapedTiles = (map, { terrains, sheetRow }) => {
  const belongs = (column, row) =>
    terrains.includes(map.terrain[row]?.[column] ?? terrains[0]);
  return map.terrain.map((tiles, row) =>
    tiles.map((tile, column) =>
      terrains.includes(tile) ? sheetRow * SHAPE_COUNT + resolveShape(belongs, column, row) : NO_TILE,
    ),
  );
};

export const findShapedTiles = (map, terrain) => {
  const sheet = SHEET_ROWS.find(({ terrains }) => terrains.length === 1 && terrains[0] === terrain);
  const whole = sheet.sheetRow * SHAPE_COUNT + resolveShape(() => true, 0, 0);
  return { tiles: shapedTiles(map, sheet), whole };
};

export const createEmptyLayer = (scene, map, textureKey) =>
  createLayer(
    scene,
    map.terrain.map((tiles) => tiles.map(() => NO_TILE)),
    textureKey,
  );

export const createTerrainLayers = (scene, map, ground, textureKey) => {
  createLayer(scene, groundTiles(map, GROUND_VARIANTS[ground]), textureKey);
  SHEET_ROWS.filter(occursIn(map)).forEach((sheet) =>
    createLayer(scene, shapedTiles(map, sheet), textureKey),
  );
};

export const createCollisionLayer = (scene, { solid }) => {
  const toTile = (isSolid) => (isSolid ? SOLID_TILE : NO_TILE);
  const layer = createLayer(scene, solid.map((cells) => cells.map(toTile)))
    .setCollision(SOLID_TILE)
    .setVisible(false);
  let shown = solid;

  const syncTile = (isSolid, column, row) => {
    if (isSolid === shown[row][column]) return;
    if (isSolid) layer.putTileAt(SOLID_TILE, column, row);
    else layer.removeTileAt(column, row);
  };

  return {
    layer,
    sync({ solid: next }) {
      next.forEach((cells, row) =>
        cells.forEach((isSolid, column) => syncTile(isSolid, column, row)),
      );
      shown = next;
    },
  };
};
