export const TILE_SIZE = 16;

export const Tile = Object.freeze({
  GRASS: 0,
  FLOWERS: 1,
  PATH: 2,
  SOIL: 3,
  WATER: 4,
  TRUNK: 5,
  FENCE: 6,
  ROCK: 7,
  ROOF: 8,
  WALL: 9,
  DOOR: 10,
  WINDOW: 11,
  WOODS: 12,
  CANOPY: 13,
});

export const SOLID_TILES = Object.freeze([
  Tile.WATER,
  Tile.TRUNK,
  Tile.FENCE,
  Tile.ROCK,
  Tile.ROOF,
  Tile.WALL,
  Tile.DOOR,
  Tile.WINDOW,
  Tile.WOODS,
]);

export const isSolid = (tile) => SOLID_TILES.includes(tile);
