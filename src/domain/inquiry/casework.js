import { isMet } from '../conditions.js';
import { FailureReason, failure } from '../failureReason.js';
import { CASES, PUZZLES } from '../lore/inquiries/cases.js';
import { EVIDENCE } from '../lore/inquiries/evidence.js';
import { countHints, isNoted, isSolved, isStarted, withInquiry } from './inquiry.js';
import { SourceKind } from './inquiryIds.js';
import { MECHANICS } from './mechanics.js';

export const PuzzleStatus = Object.freeze({
  WAITING: 'waiting',
  OPEN: 'open',
  SOLVED: 'solved',
});

export const hasEvidence = (state, evidenceId) => {
  if (!Object.hasOwn(EVIDENCE, evidenceId)) return false;
  const { source, when } = EVIDENCE[evidenceId];
  return source === SourceKind.KNOWN ? isMet(state, when) : isNoted(state, evidenceId);
};

export const listEvidence = (state) =>
  Object.keys(EVIDENCE).filter((evidenceId) => hasEvidence(state, evidenceId));

const listMissingNeeds = (state, puzzleId) =>
  PUZZLES[puzzleId].needs.filter(
    ({ evidenceIds }) => !evidenceIds.some((evidenceId) => hasEvidence(state, evidenceId)),
  );

const isPuzzle = (puzzleId) => typeof puzzleId === 'string' && Object.hasOwn(PUZZLES, puzzleId);

export const isSupported = (state, puzzleId) =>
  isStarted(state, PUZZLES[puzzleId].caseId) &&
  PUZZLES[puzzleId].after.every((earlier) => isSolved(state, earlier)) &&
  listMissingNeeds(state, puzzleId).length === 0;

export const resolvePuzzleStatus = (state, puzzleId) => {
  if (isSolved(state, puzzleId)) return PuzzleStatus.SOLVED;
  return isSupported(state, puzzleId) ? PuzzleStatus.OPEN : PuzzleStatus.WAITING;
};

export const findLead = (state, caseId) => {
  const missing = Object.keys(CASES[caseId].puzzles)
    .filter((puzzleId) => !isSolved(state, puzzleId))
    .flatMap((puzzleId) => listMissingNeeds(state, puzzleId));
  return missing[0]?.lead ?? null;
};

export const lastAnswerOf = ({ inquiry }, puzzleId) =>
  inquiry.attempts[puzzleId]?.answer ?? MECHANICS[PUZZLES[puzzleId].mechanic].empty(PUZZLES[puzzleId]);

const recordAttempt = (state, puzzleId, answer) => {
  const count = (state.inquiry.attempts[puzzleId]?.count ?? 0) + 1;
  return withInquiry(state, { attempts: { ...state.inquiry.attempts, [puzzleId]: { count, answer } } });
};

export const attemptPuzzle = (state, puzzleId, answer) => {
  if (!isPuzzle(puzzleId) || resolvePuzzleStatus(state, puzzleId) !== PuzzleStatus.OPEN) {
    return failure(FailureReason.PUZZLE_CLOSED);
  }
  const puzzle = PUZZLES[puzzleId];
  const { isAnswer, isComplete, isRight } = MECHANICS[puzzle.mechanic];
  if (!isAnswer(puzzle, answer) || !isComplete(puzzle, answer)) {
    return failure(FailureReason.ANSWER_INCOMPLETE);
  }
  const tried = recordAttempt(state, puzzleId, answer);
  if (!isRight(puzzle, answer)) return { ok: true, isRight: false, state: tried };
  const solved = { ...tried.inquiry.solved, [puzzleId]: state.clock.day };
  return { ok: true, isRight: true, state: withInquiry(tried, { solved }) };
};

export const askHint = (state, puzzleId) => {
  if (!isPuzzle(puzzleId) || resolvePuzzleStatus(state, puzzleId) !== PuzzleStatus.OPEN) return state;
  const count = countHints(state, puzzleId);
  if (count === PUZZLES[puzzleId].hints.length) return state;
  return withInquiry(state, { hints: { ...state.inquiry.hints, [puzzleId]: count + 1 } });
};
