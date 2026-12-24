import { toSpotId } from './gathering.js';
import { PROPERTY_ID, isDecoration } from './property.js';
import { STRUCTURES, coveredTiles } from './structures.js';
import { tileKey } from './tiles.js';

export const createLand = () => ({ cleared: {} });

export const isCleared = ({ land }, spotId) => spotId in land.cleared;

const describeBuilding = ({ buildingId, kind, column, row }) => ({
  type: STRUCTURES[kind].prop,
  column,
  row,
  buildingId,
});

export const resolveLand = (map, regionId, state) => {
  const isHome = regionId === PROPERTY_ID;
  const buildings = isHome ? state.homestead.buildings : [];
  const plots = isHome ? state.plots : new Map();
  const solidity = new Map();
  const isGone = (prop) => isCleared(state, toSpotId(regionId, prop));

  map.props.filter(isGone).forEach((prop) => solidity.set(tileKey(prop), false));
  buildings.forEach((building) =>
    coveredTiles(building).forEach((tile) =>
      solidity.set(tileKey(tile), STRUCTURES[building.kind].isSolid),
    ),
  );
  const covered = new Set(buildings.flatMap(coveredTiles).map(tileKey));
  const isHidden = (prop) =>
    isGone(prop) || covered.has(tileKey(prop)) || (isDecoration(prop) && plots.has(tileKey(prop)));

  return {
    ...map,
    solid: map.solid.map((cells, row) =>
      cells.map((isSolid, column) => solidity.get(tileKey({ column, row })) ?? isSolid),
    ),
    props: [...map.props.filter((prop) => !isHidden(prop)), ...buildings.map(describeBuilding)],
  };
};

const advanceSpot = (remainingMs, elapsedMs, isOccupied) => {
  if (remainingMs === null) return null;
  return Math.max(isOccupied ? 1 : 0, remainingMs - elapsedMs);
};

export const advanceLand = (land, elapsedMs, occupiedSpotIds = []) => {
  const spots = Object.entries(land.cleared);
  if (spots.every(([, remainingMs]) => remainingMs === null)) return land;
  const cleared = Object.fromEntries(
    spots
      .map(([spotId, remainingMs]) => [
        spotId,
        advanceSpot(remainingMs, elapsedMs, occupiedSpotIds.includes(spotId)),
      ])
      .filter(([, remainingMs]) => remainingMs !== 0),
  );
  return { cleared };
};

const listSpots = ({ cleared }) => Object.keys(cleared).join();

export const hasLandChanged = (previous, current) =>
  previous !== current && listSpots(previous) !== listSpots(current);
