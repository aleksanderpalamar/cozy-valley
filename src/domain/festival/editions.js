import { openFestival } from './festivalClock.js';
import { Involvement } from './festivalIds.js';
import { FESTIVALS } from './festivals.js';

const FRESH_EDITION = Object.freeze({
  done: Object.freeze({}),
  works: Object.freeze({}),
  hasKeepsake: false,
  partner: null,
});

export const createFestivals = () => ({ editions: {}, draft: null });

export const editionIdOf = ({ festivalId, year }) => `${festivalId}-${year}`;

const withFestivals = (state, changes) => ({
  ...state,
  festivals: { ...state.festivals, ...changes },
});

export const editionOf = ({ festivals }, current) =>
  festivals.editions[editionIdOf(current)] ?? FRESH_EDITION;

export const changeEdition = (state, current, changes) => {
  const edition = { ...editionOf(state, current), ...changes };
  return withFestivals(state, {
    editions: { ...state.festivals.editions, [editionIdOf(current)]: edition },
  });
};

const isOffered = ({ festivalId }, activityId) =>
  FESTIVALS[festivalId].activities.includes(activityId);

const findOffered = (state, activityId) => {
  const current = openFestival(state);
  return current !== null && isOffered(current, activityId) ? current : null;
};

export const hasVisited = ({ festivals }, current) => editionIdOf(current) in festivals.editions;

export const visitFestival = (state) => {
  const current = openFestival(state);
  if (current === null || hasVisited(state, current)) return state;
  return changeEdition(state, current, {});
};

export const involvementIn = (state, activityId) => {
  const current = openFestival(state);
  return current === null ? null : (editionOf(state, current).done[activityId] ?? null);
};

export const hasJoined = (state, activityId) =>
  involvementIn(state, activityId) === Involvement.JOINED;

export const recordActivity = (state, activityId, involvement) => {
  const current = findOffered(state, activityId);
  if (current === null || hasJoined(state, activityId)) return state;
  const { done } = editionOf(state, current);
  if (done[activityId] === involvement) return state;
  return changeEdition(state, current, { done: { ...done, [activityId]: involvement } });
};

export const keepDraft = (state, activityId, play) => {
  const current = findOffered(state, activityId);
  if (current === null) return state;
  return withFestivals(state, { draft: { editionId: editionIdOf(current), activityId, play } });
};

export const dropDraft = (state) =>
  state.festivals.draft === null ? state : withFestivals(state, { draft: null });

export const draftOf = (state, activityId) => {
  const { draft } = state.festivals;
  const current = findOffered(state, activityId);
  if (current === null || draft?.activityId !== activityId) return null;
  return draft.editionId === editionIdOf(current) ? draft.play : null;
};

export const finishWork = (state, activityId, play) => {
  const current = findOffered(state, activityId);
  if (current === null) return state;
  const recorded = recordActivity(state, activityId, Involvement.JOINED);
  const { works } = editionOf(recorded, current);
  return dropDraft(changeEdition(recorded, current, { works: { ...works, [activityId]: play } }));
};

const listEditions = ({ festivals }) =>
  Object.entries(festivals.editions).map(([editionId, edition]) => ({
    festivalId: Object.keys(FESTIVALS).find((id) => editionId.startsWith(`${id}-`)),
    ...edition,
  }));

export const hasAttended = (state, festivalId) =>
  listEditions(state).some((edition) => edition.festivalId === festivalId);

export const hasEverJoined = (state, activityId) =>
  listEditions(state).some(({ done }) => done[activityId] === Involvement.JOINED);

export const listKeepsakes = (state) => {
  const kept = new Set(
    listEditions(state).flatMap(({ festivalId, hasKeepsake }) => (hasKeepsake ? [festivalId] : [])),
  );
  return Object.keys(FESTIVALS).filter((festivalId) => kept.has(festivalId));
};
