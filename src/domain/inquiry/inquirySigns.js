import { isMet } from '../conditions.js';
import { Manifestation } from '../legends/legendIds.js';
import { SignKind } from '../legends/signKinds.js';
import { CASES } from '../lore/inquiries/cases.js';
import { EVIDENCE } from '../lore/inquiries/evidence.js';
import { SCENERY } from '../lore/inquiries/scenery.js';
import { describeArea } from '../placeArea.js';
import { TILE_SIZE } from '../terrain.js';
import { endingOf, isFinished, isNoted, isStarted } from './inquiry.js';
import { findOpening } from './openings.js';

const MIDDLE = 0.5;

const spotOf = ({ column, row }, host) => {
  if (host === null) return { x: (column + MIDDLE) * TILE_SIZE, y: (row + MIDDLE) * TILE_SIZE };
  const area = describeArea({ column, row }, { width: host.width, height: 1 });
  return { x: (area.left + area.right) / 2, y: area.bottom, area };
};

const toSign = (signKind, signId, { label, text, place, host = null, lift = 0, caption = null, isQuiet = true, isTakeable = false }) => ({
  signKind,
  signId,
  label,
  text,
  caption,
  isQuiet,
  isTakeable,
  lift,
  hostLabel: host?.label ?? null,
  manifestation: Manifestation.KEEPSAKE,
  answerId: null,
  column: place.column,
  row: place.row,
  ...spotOf(place, host),
});

const PLACED_EVIDENCE = Object.freeze(Object.entries(EVIDENCE).filter(([, { place }]) => place));

const isIn =
  (regionId) =>
  ([, { place }]) =>
    place.regionId === regionId;

const isWaiting = (state, [evidenceId, { caseId, when }]) =>
  isStarted(state, caseId) && !isFinished(state, caseId) && !isNoted(state, evidenceId) && isMet(state, when);

const describeFinding = ({ host, caption, text }) =>
  host === null ? { caption, text } : { caption: null, text: `${caption} ${text}` };

const listEvidenceSigns = (state, regionId) => {
  const openingId = findOpening(state, regionId);
  return PLACED_EVIDENCE.filter(isIn(regionId))
    .filter((placed) => placed[0] === openingId || isWaiting(state, placed))
    .map(([evidenceId, evidence]) =>
      toSign(SignKind.EVIDENCE, evidenceId, {
        ...evidence,
        ...describeFinding(evidence),
        label: evidence.label ?? evidence.title,
      }),
    );
};

const listScenery = (state, regionId) =>
  Object.entries(SCENERY)
    .filter(isIn(regionId))
    .filter(([, { evidenceId }]) => isWaiting(state, [evidenceId, EVIDENCE[evidenceId]]))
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
  ...listScenery(state, regionId),
  ...listTraces(state, regionId),
];
