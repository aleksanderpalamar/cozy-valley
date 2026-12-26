import { CASES } from '../lore/inquiries/cases.js';
import { EVIDENCE } from '../lore/inquiries/evidence.js';
import { SourceKind } from './inquiryIds.js';

export const createInquiry = () => ({
  evidence: {},
  started: {},
  attempts: {},
  hints: {},
  solved: {},
  endings: {},
  reconciled: [],
});

export const withInquiry = (state, changes) => ({
  ...state,
  inquiry: { ...state.inquiry, ...changes },
});

export const isStarted = ({ inquiry }, caseId) => Object.hasOwn(inquiry.started, caseId);

export const isSolved = ({ inquiry }, puzzleId) => Object.hasOwn(inquiry.solved, puzzleId);

export const endingOf = ({ inquiry }, caseId) => inquiry.endings[caseId]?.endingId ?? null;

export const isFinished = (state, caseId) => endingOf(state, caseId) !== null;

export const isReconciled = ({ inquiry }, caseId) => inquiry.reconciled.includes(caseId);

export const isNoted = ({ inquiry }, evidenceId) => Object.hasOwn(inquiry.evidence, evidenceId);

export const countHints = ({ inquiry }, puzzleId) => inquiry.hints[puzzleId] ?? 0;

const startCase = (state, caseId) =>
  isStarted(state, caseId)
    ? state
    : withInquiry(state, { started: { ...state.inquiry.started, [caseId]: state.clock.day } });

const isCollectable = (evidenceId) =>
  Object.hasOwn(EVIDENCE, evidenceId) && EVIDENCE[evidenceId].source !== SourceKind.KNOWN;

export const noteEvidence = (state, evidenceId) => {
  if (!isCollectable(evidenceId) || isNoted(state, evidenceId)) return state;
  const { day, minutes } = state.clock;
  const evidence = { ...state.inquiry.evidence, [evidenceId]: { day, minutes: Math.floor(minutes) } };
  return startCase(withInquiry(state, { evidence }), EVIDENCE[evidenceId].caseId);
};

export const isReadyToConclude = (state, caseId) =>
  isStarted(state, caseId) &&
  !isFinished(state, caseId) &&
  Object.keys(CASES[caseId].puzzles).every((puzzleId) => isSolved(state, puzzleId));

export const concludeCase = (state, caseId, endingId) => {
  if (!Object.hasOwn(CASES, caseId) || !Object.hasOwn(CASES[caseId].endings, endingId)) return state;
  if (!isReadyToConclude(state, caseId)) return state;
  const endings = { ...state.inquiry.endings, [caseId]: { endingId, day: state.clock.day } };
  return withInquiry(state, { endings });
};

const strainOf = (state, caseId) => CASES[caseId].endings[endingOf(state, caseId)]?.strain ?? null;

export const findStrain = (state, npcId) =>
  Object.keys(CASES).find(
    (caseId) => strainOf(state, caseId)?.npcId === npcId && !isReconciled(state, caseId),
  ) ?? null;

export const reconcile = (state, caseId) => {
  if (!Object.hasOwn(CASES, caseId) || strainOf(state, caseId) === null || isReconciled(state, caseId)) {
    return state;
  }
  return withInquiry(state, { reconciled: [...state.inquiry.reconciled, caseId] });
};

export const countSharedCases = (state, npcId) =>
  Object.keys(CASES).filter(
    (caseId) => CASES[caseId].confidantId === npcId && isFinished(state, caseId),
  ).length;
