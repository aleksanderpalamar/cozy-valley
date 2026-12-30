import { EvidenceOrigin, SourceKind } from '../../inquiry/inquiryIds.js';
import { RegionId } from '../../regionIds.js';

const NONE = Object.freeze([]);

const evidence = ({ when = {}, sketches = NONE, relatedIds = NONE, isStack = false, isQuiet = false, isTakeable = false, ...details }) =>
  Object.freeze({
    ...details,
    when: Object.freeze(when),
    sketches: Object.freeze(sketches),
    relatedIds: Object.freeze(relatedIds),
    isStack,
    isQuiet,
    isTakeable,
  });

export const inside = (prop, label, width = 1) => Object.freeze({ prop, label, width });

const found = (origin) => (caseId, regionId, [column, row], details) =>
  evidence({
    caption: null,
    host: null,
    isOpening: false,
    lift: 0,
    ...details,
    origin,
    caseId,
    regionId,
    source: SourceKind.PLACE,
    place: Object.freeze({ regionId, column, row }),
  });

export const seen = found(EvidenceOrigin.OBSERVED);

export const recorded = found(EvidenceOrigin.RECORD);

export const heardFrom = (caseId, npcId, regionId, details) =>
  evidence({ ...details, origin: EvidenceOrigin.ACCOUNT, caseId, npcId, regionId, source: SourceKind.TALK });

const known = (origin) => (caseId, when, details) =>
  evidence({ regionId: null, ...details, when, origin, caseId, source: SourceKind.KNOWN });

export const readOnStone = (caseId, factId, details) =>
  known(EvidenceOrigin.RECORD)(caseId, { facts: [factId] }, { ...details, regionId: RegionId.CEMETERY });

export const readInBook = (caseId, lessonId, details) =>
  known(EvidenceOrigin.BOOK)(caseId, { knows: [lessonId] }, { ...details, lessonId });

export const alreadySeen = (caseId, clueId, regionId, details) =>
  known(EvidenceOrigin.OBSERVED)(caseId, { clues: [clueId] }, { ...details, regionId });

export const need = (lead, ...evidenceIds) =>
  Object.freeze({ lead, evidenceIds: Object.freeze(evidenceIds) });

export const puzzle = ({ after = NONE, pieceSketches = {}, slotSketches = {}, ...details }) =>
  Object.freeze({
    ...details,
    after: Object.freeze(after),
    pieceSketches: Object.freeze(pieceSketches),
    slotSketches: Object.freeze(slotSketches),
  });

export const ending = (label, reply, trace, strain = null) =>
  Object.freeze({ label, reply, trace, strain: strain && Object.freeze(strain) });

export const inquiry = ({ puzzles, endings, ...details }) =>
  Object.freeze({ ...details, puzzles: Object.freeze(puzzles), endings: Object.freeze(endings) });
