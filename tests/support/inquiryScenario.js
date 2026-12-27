import { attemptPuzzle, hasEvidence, resolvePuzzleStatus, PuzzleStatus } from '../../src/domain/inquiry/casework.js';
import { learnFacts } from '../../src/domain/exploration.js';
import { concludeCase, noteEvidence } from '../../src/domain/inquiry/inquiry.js';
import { Mechanic, SourceKind } from '../../src/domain/inquiry/inquiryIds.js';
import { learn } from '../../src/domain/library/learning.js';
import { CASES, PUZZLES } from '../../src/domain/lore/inquiries/cases.js';
import { EVIDENCE } from '../../src/domain/lore/inquiries/evidence.js';

export const solutionOf = (puzzleId) => {
  const puzzle = PUZZLES[puzzleId];
  switch (puzzle.mechanic) {
    case Mechanic.MATCH:
      return Object.fromEntries(Object.entries(puzzle.accepts).map(([slot, [first]]) => [slot, first]));
    case Mechanic.COUNT:
      return puzzle.accepts[0];
    default:
      return puzzle.solutions[0];
  }
};

export const gatherEvidence = (state, caseId) =>
  Object.entries(EVIDENCE)
    .filter(([, evidence]) => evidence.caseId === caseId)
    .reduce((next, [evidenceId, { source, lessonId, when }]) => {
      if (source !== SourceKind.KNOWN) return noteEvidence(next, evidenceId);
      if (when.facts) return learnFacts(next, when.facts);
      return lessonId ? learn(next, lessonId) : next;
    }, state);

export const solveCase = (state, caseId) => {
  let next = state;
  const isOpen = (puzzleId) => resolvePuzzleStatus(next, puzzleId) === PuzzleStatus.OPEN;
  for (let open = Object.keys(CASES[caseId].puzzles).find(isOpen); open; open = Object.keys(CASES[caseId].puzzles).find(isOpen)) {
    next = attemptPuzzle(next, open, solutionOf(open)).state;
  }
  return next;
};

export const finishCase = (state, caseId, endingId) =>
  concludeCase(solveCase(gatherEvidence(state, caseId), caseId), caseId, endingId);

export { hasEvidence };
