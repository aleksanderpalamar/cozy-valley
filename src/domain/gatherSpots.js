import { findGatherSpots } from './gathering.js';
import { RegionId } from './regionIds.js';
import { regionMapOf } from './regionMaps.js';

let knownSpots = null;

const collectSpots = () =>
  new Map(
    Object.values(RegionId)
      .flatMap((regionId) => findGatherSpots(regionId, regionMapOf(regionId)))
      .map((spot) => [spot.spotId, spot]),
  );

export const findGatherSpot = (spotId) => {
  knownSpots ??= collectSpots();
  return knownSpots.get(spotId) ?? null;
};

export const isGatherSpot = (spotId) => findGatherSpot(spotId) !== null;
