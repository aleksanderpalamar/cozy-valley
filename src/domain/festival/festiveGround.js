import { tileKey } from '../tiles.js';
import { listCoveredTiles } from './layouts/pieces.js';
import { INDOORS, OUTDOORS } from './layouts/venues.js';

const VENUES = Object.freeze([...Object.values(OUTDOORS), ...Object.values(INDOORS)]);

const markGround = (regionId) =>
  new Set(
    VENUES.flatMap((venue) => venue[regionId] ?? [])
      .filter(({ isSolid }) => isSolid)
      .flatMap(listCoveredTiles)
      .map(tileKey),
  );

const ground = new Map();

export const listFestiveGround = (regionId) => {
  if (!ground.has(regionId)) ground.set(regionId, markGround(regionId));
  return ground.get(regionId);
};
