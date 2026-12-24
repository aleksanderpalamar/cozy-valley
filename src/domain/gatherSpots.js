import { findGatherSpots } from './gathering.js';
import { RegionId } from './regionIds.js';
import { regionMapOf } from './regionMaps.js';

let knownSpots = null;

const collectSpots = () =>
  new Set(
    Object.values(RegionId).flatMap((regionId) =>
      findGatherSpots(regionId, regionMapOf(regionId)).map(({ spotId }) => spotId),
    ),
  );

export const isGatherSpot = (spotId) => {
  knownSpots ??= collectSpots();
  return knownSpots.has(spotId);
};
