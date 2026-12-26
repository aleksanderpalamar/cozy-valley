import { FailureReason, failure } from './failureReason.js';
import { findGatherSpot } from './gatherSpots.js';
import { GATHERABLES, toSpotId, yieldOf } from './gathering.js';
import { pickUp } from './load.js';
import { POINTS, resolvePage } from './points.js';
import { seasonOf } from './time/calendar.js';

const ITEMS_PER_FIND = 1;

export const createExploration = () => ({ visited: [], inspected: [], facts: [], gathered: {} });

const withExploration = (state, changes) => ({
  ...state,
  exploration: { ...state.exploration, ...changes },
});

export const visitRegion = (state, regionId) => {
  const { visited } = state.exploration;
  if (visited.includes(regionId)) return state;
  return withExploration(state, { visited: [...visited, regionId] });
};

export const findNewFacts = ({ exploration }, factIds) =>
  [...new Set(factIds)].filter((factId) => !exploration.facts.includes(factId));

export const learnFacts = (state, factIds) => {
  const newFacts = findNewFacts(state, factIds);
  if (newFacts.length === 0) return state;
  return withExploration(state, { facts: [...state.exploration.facts, ...newFacts] });
};

export const isInspected = ({ exploration }, pointId) => exploration.inspected.includes(pointId);

const markInspected = (state, pointId) =>
  isInspected(state, pointId)
    ? state
    : withExploration(state, { inspected: [...state.exploration.inspected, pointId] });

export const inspectPoint = (state, pointId) => {
  const { pages, facts, gives } = POINTS[pointId];
  const { text, choiceId = null, momentId = null } = resolvePage(state, pages);
  const newFacts = findNewFacts(state, facts);
  const itemId = gives && !isInspected(state, pointId) ? gives : null;
  const explored = learnFacts(markInspected(state, pointId), facts);
  if (itemId === null) {
    return { ok: true, state: explored, text, choiceId, momentId, newFacts, itemId };
  }

  const addition = pickUp(state, [{ itemId, quantity: ITEMS_PER_FIND }]);
  if (!addition.ok) return addition;
  return {
    ok: true,
    state: { ...explored, inventory: addition.inventory },
    text,
    choiceId,
    momentId,
    newFacts,
    itemId,
  };
};

export const isGathered = ({ exploration }, spotId) => spotId in exploration.gathered;

export const isGatheredProp = (state, regionId, prop) =>
  prop.type in GATHERABLES && isGathered(state, toSpotId(regionId, prop));

export const gather = (state, { spotId }) => {
  const spot = findGatherSpot(spotId);
  if (spot === null) return failure(FailureReason.NOT_USABLE);
  const itemId = yieldOf(spot, seasonOf(state));
  if (isGathered(state, spotId)) return failure(FailureReason.ALREADY_GATHERED);
  const addition = pickUp(state, [{ itemId, quantity: ITEMS_PER_FIND }]);
  if (!addition.ok) return addition;
  const gathered = { ...state.exploration.gathered, [spotId]: spot.respawnMs };
  return {
    ok: true,
    itemId,
    state: { ...withExploration(state, { gathered }), inventory: addition.inventory },
  };
};

export const advanceGathered = (exploration, elapsedMs) => {
  const spots = Object.entries(exploration.gathered);
  if (spots.length === 0) return exploration;
  const gathered = Object.fromEntries(
    spots
      .map(([spotId, remainingMs]) => [spotId, remainingMs - elapsedMs])
      .filter(([, remainingMs]) => remainingMs > 0),
  );
  return { ...exploration, gathered };
};

const DISCOVERY_FIELDS = Object.freeze(['visited', 'inspected', 'facts']);

export const haveDiscoveriesChanged = (previous, current) =>
  DISCOVERY_FIELDS.some((field) => previous?.[field] !== current?.[field]);
