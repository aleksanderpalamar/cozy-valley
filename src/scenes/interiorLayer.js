import { TextureKey } from '../assets.js';
import { InteriorTheme } from '../domain/regions.js';
import { Terrain } from '../domain/terrain.js';
import { pickVariant } from '../domain/variation.js';
import { createLayer } from './terrainLayers.js';

const TILES_PER_THEME = 26;
const FLOOR_VARIANTS = 4;
const WALL_TOP_TILE = 4;
const WALL_BASE_TILE = 5;
const FIRST_TRIM_TILE = 6;
const FIRST_CORNER_TILE = 22;
const THEMES = Object.freeze([
  InteriorTheme.HOME,
  InteriorTheme.CANTINA,
  InteriorTheme.EMPORIUM,
  InteriorTheme.POST_OFFICE,
  InteriorTheme.LIBRARY,
  InteriorTheme.FLOWER_SHOP,
  InteriorTheme.SHED,
  InteriorTheme.COOP,
]);
const PAINTED_THEMES = Object.freeze([
  InteriorTheme.LIGHTHOUSE,
  InteriorTheme.LANTERN_ROOM,
  InteriorTheme.TENT,
]);
const SIDES = Object.freeze([[0, -1], [1, 0], [0, 1], [-1, 0]]);
const CORNERS = Object.freeze([[1, -1], [1, 1], [-1, 1], [-1, -1]]);

const resolveTrim = (map, column, row) => {
  const isRoom = ([x, y]) =>
    (map.terrain[row + y]?.[column + x] ?? Terrain.VOID) !== Terrain.VOID;
  const mask = SIDES.reduce((sum, side, index) => sum + (isRoom(side) ? 2 ** index : 0), 0);
  const corner = CORNERS.findIndex(isRoom);
  return mask === 0 && corner >= 0 ? FIRST_CORNER_TILE + corner : FIRST_TRIM_TILE + mask;
};

const resolveTile = (map, terrain, column, row) => {
  switch (terrain) {
    case Terrain.FLOOR:
      return pickVariant(column, row, FLOOR_VARIANTS);
    case Terrain.WALL_TOP:
      return WALL_TOP_TILE;
    case Terrain.WALL_BASE:
      return WALL_BASE_TILE;
    default:
      return resolveTrim(map, column, row);
  }
};

const findSheet = (theme) =>
  PAINTED_THEMES.includes(theme)
    ? { textureKey: TextureKey.LIGHTHOUSE_ROOMS, themes: PAINTED_THEMES }
    : { textureKey: TextureKey.INTERIORS, themes: THEMES };

export const createInteriorLayer = (scene, map, theme) => {
  const { textureKey, themes } = findSheet(theme);
  const firstTile = themes.indexOf(theme) * TILES_PER_THEME;
  const data = map.terrain.map((tiles, row) =>
    tiles.map((terrain, column) => firstTile + resolveTile(map, terrain, column, row)),
  );
  return createLayer(scene, data, textureKey);
};
