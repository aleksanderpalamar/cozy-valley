import { GATHERABLES, toSpotId } from './gathering.js';
import { listWeeds } from './ground.js';
import { homeMapOf } from './home/homeMap.js';
import { annexTiles, listAnnexes } from './home/residences.js';
import { PROPERTY_ID, isDecoration } from './property.js';
import { RegionId } from './regionIds.js';
import { STRUCTURES, coveredTiles } from './structures.js';
import { tileKey } from './tiles.js';
import { isTended } from './wilds.js';

export const createLand = () => ({ cleared: {} });

export const isCleared = ({ land }, spotId) => spotId in land.cleared;

const describeBuilding = ({ buildingId, kind, column, row }) => ({
  type: STRUCTURES[kind].prop,
  column,
  row,
  buildingId,
});

const describeAnnex = ({ prop, column, row }) => ({ type: prop, column, row });

const describeWeed = ({ stage, column, row }) => ({ type: stage.prop, column, row });

const createYielding = (state, weeds) => {
  const overgrown = new Set(weeds.map(tileKey));
  return (prop) => {
    const isWorked = state.plots.has(tileKey(prop)) || overgrown.has(tileKey(prop));
    if (isDecoration(prop)) return isWorked || isTended(state, prop);
    return prop.type in GATHERABLES && isWorked;
  };
};

export const resolveLand = (map, regionId, state) => {
  if (regionId === RegionId.HOME) return homeMapOf(state.home);
  const isHome = regionId === PROPERTY_ID;
  const buildings = isHome ? state.homestead.buildings : [];
  const annexes = isHome ? listAnnexes(state.home) : [];
  const weeds = isHome ? listWeeds(state, map) : [];
  const hasGivenWay = isHome ? createYielding(state, weeds) : () => false;
  const solidity = new Map();
  const isGone = (prop) => isCleared(state, toSpotId(regionId, prop));

  map.props.filter(isGone).forEach((prop) => solidity.set(tileKey(prop), false));
  buildings.forEach((building) =>
    coveredTiles(building).forEach((tile) =>
      solidity.set(tileKey(tile), STRUCTURES[building.kind].isSolid),
    ),
  );
  annexes.flatMap(annexTiles).forEach((tile) => solidity.set(tileKey(tile), true));
  const covered = new Set(
    [...buildings.flatMap(coveredTiles), ...annexes.flatMap(annexTiles)].map(tileKey),
  );
  const isHidden = (prop) =>
    isGone(prop) || covered.has(tileKey(prop)) || hasGivenWay(prop);

  return {
    ...map,
    solid: map.solid.map((cells, row) =>
      cells.map((isSolid, column) => solidity.get(tileKey({ column, row })) ?? isSolid),
    ),
    props: [
      ...map.props.filter((prop) => !isHidden(prop)),
      ...annexes.map(describeAnnex),
      ...buildings.map(describeBuilding),
      ...weeds.map(describeWeed),
    ],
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
