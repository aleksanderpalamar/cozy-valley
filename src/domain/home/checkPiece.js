import { FailureReason, failure } from '../failureReason.js';
import { KEEPSAKE_TILES } from '../festival/keepsakeSpots.js';
import { Prop } from '../props.js';
import { Terrain } from '../terrain.js';
import { includesTile } from '../tiles.js';
import { FURNITURE, Layer, footprintOf } from './furniture.js';
import { isEasyToReach, listEntryTiles, listOpenings } from './homeAccess.js';
import { homeShellOf } from './homeMap.js';

const CHIMNEY = Object.freeze([0, 1, 2]);
const FINE = Object.freeze({ ok: true });

const listWallFixtures = ({ props }) =>
  props.flatMap(({ type, column, row }) =>
    type === Prop.FIREPLACE
      ? CHIMNEY.map((step) => ({ column: column + step, row: row - 1 }))
      : [{ column, row }],
  );

const overlapsAny = (tiles, pieces) => {
  const taken = pieces.flatMap(footprintOf);
  return tiles.some((tile) => includesTile(taken, tile));
};

const isTerrain = ({ terrain }, wanted) => ({ column, row }) => terrain[row]?.[column] === wanted;

const isFloor = (shell) => (tile) =>
  isTerrain(shell, Terrain.FLOOR)(tile) && !shell.solid[tile.row][tile.column];

const findWallProblem = (shell, tiles) => {
  if (!tiles.every(isTerrain(shell, Terrain.WALL_BASE))) return FailureReason.NEEDS_WALL;
  const fixtures = listWallFixtures(shell);
  if (tiles.some((tile) => includesTile(fixtures, tile))) return FailureReason.OCCUPIED;
  return tiles.some((tile) => includesTile(KEEPSAKE_TILES, tile)) ? FailureReason.RESERVED_WALL : null;
};

const findSurfaceProblem = (others, tiles) => {
  const tables = others.filter(({ kind }) => FURNITURE[kind].holdsThings).flatMap(footprintOf);
  return tiles.every((tile) => includesTile(tables, tile)) ? null : FailureReason.NEEDS_TABLE;
};

const findGroundProblem = (home, layer, tiles, playerTiles) => {
  if (!tiles.every(isFloor(homeShellOf(home)))) return FailureReason.OUTSIDE_ROOM;
  const kept = layer === Layer.FLOOR ? listOpenings(home) : listEntryTiles(home).slice(0, 2);
  if (tiles.some((tile) => includesTile(kept, tile))) return FailureReason.BLOCKS_ENTRANCE;
  const isOnPlayer = layer === Layer.FLOOR && tiles.some((tile) => includesTile(playerTiles, tile));
  return isOnPlayer ? FailureReason.ON_PLAYER : null;
};

const findSpotProblem = (home, others, piece, playerTiles) => {
  const { layer } = FURNITURE[piece.kind];
  const tiles = footprintOf(piece);
  switch (layer) {
    case Layer.WALL:
      return findWallProblem(homeShellOf(home), tiles);
    case Layer.SURFACE:
      return findSurfaceProblem(others, tiles);
    default:
      return findGroundProblem(home, layer, tiles, playerTiles);
  }
};

const othersThan = (home, { furnitureId }) =>
  home.furniture.filter((piece) => piece.furnitureId !== furnitureId);

const findFitProblem = (home, piece, playerTiles = []) => {
  const { layer, turns } = FURNITURE[piece.kind];
  if (!turns.includes(piece.facing)) return FailureReason.NOT_USABLE;
  const others = othersThan(home, piece);
  const problem = findSpotProblem(home, others, piece, playerTiles);
  if (problem !== null) return problem;
  const neighbors = others.filter(({ kind }) => FURNITURE[kind].layer === layer);
  return overlapsAny(footprintOf(piece), neighbors) ? FailureReason.OCCUPIED : null;
};

export const listMisplaced = (home) =>
  home.furniture.filter((piece) => findFitProblem(home, piece) !== null);

export const checkPiece = (home, piece, playerTiles = []) => {
  const problem = findFitProblem(home, piece, playerTiles);
  if (problem !== null) return failure(problem);
  if (FURNITURE[piece.kind].layer !== Layer.FLOOR) return FINE;
  const next = { ...home, furniture: [...othersThan(home, piece), piece] };
  return isEasyToReach(next, playerTiles) ? FINE : failure(FailureReason.CUTS_ACCESS);
};
