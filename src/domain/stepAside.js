import { tilesUnderFeet } from './location.js';
import { tileKey } from './tiles.js';

const STEPS = Object.freeze([
  Object.freeze([0, 1]),
  Object.freeze([-1, 0]),
  Object.freeze([1, 0]),
  Object.freeze([0, -1]),
]);

const readTile = ({ solid }, { column, row }) => solid[row]?.[column];

const listNeighbors = ({ column, row }) =>
  STEPS.map(([x, y]) => ({ column: column + x, row: row + y }));

export const findFreeTile = (map, start) => {
  const seen = new Set([tileKey(start)]);
  let ring = [start];
  while (ring.length > 0) {
    const free = ring.find((tile) => readTile(map, tile) === false);
    if (free !== undefined) return free;
    ring = ring.flatMap(listNeighbors).filter((tile) => {
      if (readTile(map, tile) === undefined || seen.has(tileKey(tile))) return false;
      seen.add(tileKey(tile));
      return true;
    });
  }
  return null;
};

export const stepAside = (map, location) => {
  const tiles = tilesUnderFeet(location);
  if (!tiles.some((tile) => readTile(map, tile))) return null;
  const free = findFreeTile(map, tiles[0]);
  return free === null ? null : { ...location, column: free.column, row: free.row - 1 };
};
