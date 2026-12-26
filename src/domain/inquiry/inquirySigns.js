import { isMet } from '../conditions.js';
import { Manifestation } from '../legends/legendIds.js';
import { SignKind } from '../legends/signKinds.js';
import { CASES } from '../lore/inquiries/cases.js';
import { EVIDENCE } from '../lore/inquiries/evidence.js';
import { SCENERY } from '../lore/inquiries/scenery.js';
import { TILE_SIZE } from '../terrain.js';
import { endingOf, isFinished, isNoted } from './inquiry.js';

const MIDDLE = 0.5;

const toSign = (signKind, signId, { label, text, place, caption = null, isQuiet = true, isTakeable = false }) => ({
  signKind,
  signId,
  label,
  text,
  caption,
  isQuiet,
  isTakeable,
  manifestation: Manifestation.KEEPSAKE,
  answerId: null,
  column: place.column,
  row: place.row,
  x: (place.column + MIDDLE) * TILE_SIZE,
  y: (place.row + MIDDLE) * TILE_SIZE,
});

const PLACED_EVIDENCE = Object.freeze(Object.entries(EVIDENCE).filter(([, { place }]) => place));

const isIn =
  (regionId) =>
  ([, { place }]) =>
    place.regionId === regionId;

const isInPlace = (state, [evidenceId, { caseId, when, isTakeable }]) => {
  if (isFinished(state, caseId)) return false;
  return isNoted(state, evidenceId) ? !isTakeable : isMet(state, when);
};

const listEvidenceSigns = (state, regionId) =>
  PLACED_EVIDENCE.filter(isIn(regionId))
    .filter((placed) => isInPlace(state, placed))
    .map(([evidenceId, evidence]) => {
      const isKnown = isNoted(state, evidenceId);
      return toSign(SignKind.EVIDENCE, evidenceId, {
        ...evidence,
        label: evidence.label ?? evidence.title,
        caption: isKnown ? null : evidence.caption,
        isQuiet: isKnown || evidence.isQuiet,
      });
    });

const listScenery = (regionId) =>
  Object.entries(SCENERY)
    .filter(isIn(regionId))
    .map(([signId, scenery]) => toSign(SignKind.SCENERY, signId, scenery));

const listTraces = (state, regionId) =>
  Object.entries(CASES)
    .filter(([caseId, { tracePlace }]) => tracePlace.regionId === regionId && isFinished(state, caseId))
    .map(([caseId, { traceLabel, tracePlace, endings }]) =>
      toSign(SignKind.SCENERY, `${caseId}-trace`, {
        label: traceLabel,
        text: endings[endingOf(state, caseId)].trace,
        place: tracePlace,
      }),
    );

export const findInquirySigns = (state, regionId) => [
  ...listEvidenceSigns(state, regionId),
  ...listScenery(regionId),
  ...listTraces(state, regionId),
];
