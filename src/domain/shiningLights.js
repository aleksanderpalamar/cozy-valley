import { isGathered } from './exploration.js';
import { GATHERABLES, toSpotId } from './gathering.js';
import { resolveLights } from './regionLights.js';

export const findShiningLights = (regionId, map, state) =>
  resolveLights(map, state).filter(
    ({ type, column, row }) => !(type in GATHERABLES) || !isGathered(state, toSpotId(regionId, { column, row })),
  );
