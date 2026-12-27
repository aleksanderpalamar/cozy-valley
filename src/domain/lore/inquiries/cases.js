import { CaseId } from '../../inquiry/inquiryIds.js';
import { BANK_CASE } from './bankCase.js';
import { CHAIR_CASE } from './chairCase.js';
import { DEPTH_CASE } from './depthCase.js';
import { RIVER_CASE } from './riverCase.js';
import { STONE_CASE } from './stoneCase.js';
import { WIND_CASE } from './windCase.js';

export const CASES = Object.freeze({
  [CaseId.WIND]: WIND_CASE,
  [CaseId.RIVER]: RIVER_CASE,
  [CaseId.STONES]: STONE_CASE,
  [CaseId.DEPTHS]: DEPTH_CASE,
  [CaseId.CHAIR]: CHAIR_CASE,
  [CaseId.BANKS]: BANK_CASE,
});

export const PUZZLES = Object.freeze(
  Object.fromEntries(
    Object.entries(CASES).flatMap(([caseId, { puzzles }]) =>
      Object.entries(puzzles).map(([puzzleId, puzzle]) => [puzzleId, Object.freeze({ ...puzzle, caseId })]),
    ),
  ),
);
