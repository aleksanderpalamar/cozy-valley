import { Layer } from '../home/furniture.js';
import { TILE_SIZE, Terrain } from '../terrain.js';
import { bodyOf, isKnownBody } from './bodies.js';
import { splitByOpening } from './openings.js';
import { mergeTiles } from './mergeTiles.js';

const WALL_HEIGHT = 200;
const BASE_GAP = 1;
const FURNITURE_MARGIN = 1;
const FURNITURE_DEPTH = 5;
const OPAQUE = Object.freeze([Terrain.VOID, Terrain.WALL_TOP, Terrain.WALL_BASE, Terrain.ROCK, Terrain.CLIFF]);
const UPRIGHT = Object.freeze([Terrain.WALL_TOP, Terrain.WALL_BASE, Terrain.CLIFF]);

const boxOfFurniture = ({ type, column, row, size }) => {
  const base = (row + 1) * TILE_SIZE - BASE_GAP;
  return {
    left: column * TILE_SIZE + FURNITURE_MARGIN,
    right: (column + size.width) * TILE_SIZE - FURNITURE_MARGIN,
    top: base - (size.depth * TILE_SIZE - FURNITURE_DEPTH),
    bottom: base,
    height: bodyOf(type).height,
  };
};

const boxesOfProp = ({ type, column, row }) => {
  const { columns, width, depth, height, opening } = bodyOf(type);
  const middle = (column + columns / 2) * TILE_SIZE;
  const base = (row + 1) * TILE_SIZE - BASE_GAP;
  const box = { left: middle - width / 2, right: middle + width / 2, top: base - depth, bottom: base, height };
  return splitByOpening(box, opening);
};

const standsOnFloor = ({ layer }) => layer === undefined || layer === Layer.FLOOR;

const isAnchored = ({ solid }) => (prop) => isKnownBody(prop.type) || solid[prop.row]?.[prop.column];

const isOnWall = ({ terrain }) => ({ column, row }) => UPRIGHT.includes(terrain[row]?.[column]);

const listPropBoxes = (map) => {
  const anchored = isAnchored(map);
  const onWall = isOnWall(map);
  return map.props
    .filter(standsOnFloor)
    .filter((prop) => prop.size !== undefined || (anchored(prop) && (isKnownBody(prop.type) || !onWall(prop))))
    .flatMap((prop) => (prop.size === undefined ? boxesOfProp(prop) : [boxOfFurniture(prop)]));
};

const findFoot = (terrain, column, row) => {
  let foot = row;
  while (UPRIGHT.includes(terrain[foot + 1]?.[column])) foot += 1;
  return foot;
};

const listWalls = ({ terrain, columns, rows }) => {
  const feet = Array.from({ length: rows }, (_, row) =>
    Array.from({ length: columns }, (__, column) =>
      UPRIGHT.includes(terrain[row][column]) ? findFoot(terrain, column, row) : null,
    ),
  );
  return mergeTiles(feet).map(({ value, ...area }) => ({ ...area, base: (value + 1) * TILE_SIZE }));
};

const listMasses = ({ terrain }) =>
  mergeTiles(terrain.map((tiles) => tiles.map((tile) => (OPAQUE.includes(tile) ? true : null)))).map(
    ({ value, ...area }) => ({ ...area, height: WALL_HEIGHT, isMass: true }),
  );

const terrains = new WeakMap();

const readTerrain = (map) => {
  if (!terrains.has(map.terrain)) {
    terrains.set(map.terrain, { masses: listMasses(map), walls: listWalls(map) });
  }
  return terrains.get(map.terrain);
};

export const readRelief = (map) => {
  const { masses, walls } = readTerrain(map);
  return { boxes: [...masses, ...listPropBoxes(map)], walls };
};

const keyOf = ({ left, top, right, bottom, height }) => `${left},${top},${right},${bottom},${height}`;

export const listChanges = (before, after) => {
  const [old, current] = [before, after].map((boxes) => new Map(boxes.map((box) => [keyOf(box), box])));
  return [
    ...[...old].filter(([key]) => !current.has(key)),
    ...[...current].filter(([key]) => !old.has(key)),
  ].map(([, box]) => box);
};
