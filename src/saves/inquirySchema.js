import { hasEvidence, isSupported } from '../domain/inquiry/casework.js';
import { isReadyToConclude, isStarted } from '../domain/inquiry/inquiry.js';
import { SourceKind } from '../domain/inquiry/inquiryIds.js';
import { MECHANICS } from '../domain/inquiry/mechanics.js';
import { CASES, PUZZLES } from '../domain/lore/inquiries/cases.js';
import { EVIDENCE } from '../domain/lore/inquiries/evidence.js';
import { DAY_MINUTES } from '../domain/time/timeConfig.js';
import { isCount, isRecord } from './schemaChecks.js';

const isDay = (day) => isCount(day) && day >= 1;

const isLog = (catalog, log, isEntry) =>
  isRecord(log) && Object.entries(log).every(([id, entry]) => Object.hasOwn(catalog, id) && isEntry(entry, id));

const isSighting = (sighting, evidenceId) =>
  isRecord(sighting) &&
  isDay(sighting.day) &&
  isCount(sighting.minutes) &&
  sighting.minutes < DAY_MINUTES &&
  EVIDENCE[evidenceId].source !== SourceKind.KNOWN;

const mechanicOf = (puzzleId) => MECHANICS[PUZZLES[puzzleId].mechanic];

const isAttempt = (attempt, puzzleId) =>
  isRecord(attempt) &&
  isCount(attempt.count) &&
  attempt.count >= 1 &&
  mechanicOf(puzzleId).isAnswer(PUZZLES[puzzleId], attempt.answer) &&
  mechanicOf(puzzleId).isComplete(PUZZLES[puzzleId], attempt.answer);

const isHintCount = (count, puzzleId) =>
  isCount(count) && count >= 1 && count <= PUZZLES[puzzleId].hints.length;

const isConclusion = (conclusion, caseId) =>
  isRecord(conclusion) &&
  isDay(conclusion.day) &&
  typeof conclusion.endingId === 'string' &&
  Object.hasOwn(CASES[caseId].endings, conclusion.endingId);

const isReconciledList = (caseIds) =>
  Array.isArray(caseIds) &&
  new Set(caseIds).size === caseIds.length &&
  caseIds.every((caseId) => typeof caseId === 'string' && Object.hasOwn(CASES, caseId));

export const isInquiry = (inquiry) =>
  isRecord(inquiry) &&
  isLog(EVIDENCE, inquiry.evidence, isSighting) &&
  isLog(CASES, inquiry.started, isDay) &&
  isLog(PUZZLES, inquiry.attempts, isAttempt) &&
  isLog(PUZZLES, inquiry.hints, isHintCount) &&
  isLog(PUZZLES, inquiry.solved, isDay) &&
  isLog(CASES, inquiry.endings, isConclusion) &&
  isReconciledList(inquiry.reconciled);

const isPast = ({ clock }, day) => day <= clock.day;

const areSightingsCoherent = (data) =>
  Object.entries(data.inquiry.evidence).every(
    ([evidenceId, { day }]) => isPast(data, day) && isStarted(data, EVIDENCE[evidenceId].caseId),
  );

const areStartsCoherent = (data) =>
  Object.entries(data.inquiry.started).every(
    ([caseId, day]) =>
      isPast(data, day) &&
      Object.keys(data.inquiry.evidence).some((id) => EVIDENCE[id].caseId === caseId && hasEvidence(data, id)),
  );

const areEffortsCoherent = (data) =>
  [data.inquiry.attempts, data.inquiry.hints].every((log) =>
    Object.keys(log).every((puzzleId) => isSupported(data, puzzleId)),
  );

const areSolutionsCoherent = (data) =>
  Object.entries(data.inquiry.solved).every(
    ([puzzleId, day]) =>
      isPast(data, day) &&
      Object.hasOwn(data.inquiry.attempts, puzzleId) &&
      mechanicOf(puzzleId).isRight(PUZZLES[puzzleId], data.inquiry.attempts[puzzleId].answer),
  );

const beforeEndings = ({ endings: _, ...inquiry }) => ({ inquiry: { ...inquiry, endings: {} } });

const areEndingsCoherent = (data) =>
  Object.entries(data.inquiry.endings).every(
    ([caseId, { day }]) =>
      isPast(data, day) &&
      isReadyToConclude(beforeEndings(data.inquiry), caseId) &&
      data.metNpcs.includes(CASES[caseId].confidantId),
  );

const areAmendsCoherent = ({ inquiry }) =>
  inquiry.reconciled.every(
    (caseId) =>
      Object.hasOwn(inquiry.endings, caseId) &&
      CASES[caseId].endings[inquiry.endings[caseId].endingId].strain !== null,
  );

const CHECKS = Object.freeze([
  areSightingsCoherent,
  areStartsCoherent,
  areEffortsCoherent,
  areSolutionsCoherent,
  areEndingsCoherent,
  areAmendsCoherent,
]);

export const isInquiryCoherent = (data) => CHECKS.every((isCoherent) => isCoherent(data));
