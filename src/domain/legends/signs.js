import { isMet } from '../conditions.js';
import { CLUES } from '../lore/legends/clues.js';
import { ENCOUNTERS } from '../lore/legends/encounters.js';
import { TILE_SIZE } from '../terrain.js';
import { hasClue, isResolved } from './folklore.js';
import { SignKind } from './signKinds.js';

export { SignKind };

const MIDDLE = 0.5;
const NEWS_AT_ONCE = 1;

const toSign = (signKind, signId, { place, ...details }) => ({
  signKind,
  signId,
  label: details.label,
  text: details.text,
  caption: details.caption,
  manifestation: details.manifestation,
  answerId: details.answerId ?? null,
  lift: details.lift ?? 0,
  isQuiet: signKind === SignKind.TRACE,
  column: place.column,
  row: place.row,
  x: (place.column + MIDDLE) * TILE_SIZE,
  y: (place.row + MIDDLE) * TILE_SIZE,
});

const isIn =
  (regionId) =>
  ([, { place }]) =>
    place?.regionId === regionId;

const listClues = (state, regionId) =>
  Object.entries(CLUES)
    .filter(isIn(regionId))
    .filter(([clueId, { when }]) => !hasClue(state, clueId) && isMet(state, when, { regionId }))
    .slice(0, NEWS_AT_ONCE)
    .map(([clueId, clue]) => toSign(SignKind.CLUE, clueId, clue));

const listEncounters = (state, regionId) =>
  Object.entries(ENCOUNTERS)
    .filter(isIn(regionId))
    .filter(([id, { when }]) => !isResolved(state, id) && isMet(state, when, { regionId }))
    .map(([encounterId, encounter]) => toSign(SignKind.ENCOUNTER, encounterId, encounter));

const toTrace = (state, [encounterId, encounter]) => {
  const { answerId } = state.folklore.encounters[encounterId];
  return toSign(SignKind.TRACE, encounterId, {
    ...encounter,
    label: encounter.traceLabel,
    text: encounter.answers[answerId].trace,
    caption: null,
    manifestation: encounter.traceLook,
    answerId,
  });
};

const listTraces = (state, regionId) =>
  Object.entries(ENCOUNTERS)
    .filter(isIn(regionId))
    .filter(([id]) => isResolved(state, id) && state.folklore.encounters[id].day < state.clock.day)
    .map((entry) => toTrace(state, entry));

export const findSigns = (state, regionId) => [
  ...listClues(state, regionId),
  ...listEncounters(state, regionId),
  ...listTraces(state, regionId),
];
