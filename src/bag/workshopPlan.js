import { checkCosts } from '../domain/construction.js';
import { FailureReason, failure } from '../domain/failureReason.js';
import { PROPERTY_ID } from '../domain/property.js';
import { RegionId } from '../domain/regionIds.js';
import { EditRequest } from '../editor/editRequests.js';

const onlyIn = (regionId, wantedId, reason) =>
  regionId === wantedId ? { ok: true } : failure(reason);

export const checkPlan = (state, regionId, { type, kind }) => {
  const onFarm = onlyIn(regionId, PROPERTY_ID, FailureReason.AWAY_FROM_HOME);
  switch (type) {
    case EditRequest.BUILD:
      return onFarm.ok ? checkCosts(state, kind) : onFarm;
    case EditRequest.MOVE:
      return onFarm;
    case EditRequest.PLACE:
      return onlyIn(regionId, RegionId.HOME, FailureReason.NOT_AT_HOME);
    default:
      return { ok: true };
  }
};
