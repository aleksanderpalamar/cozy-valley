import { BANK_EVIDENCE } from './bankEvidence.js';
import { CHAIR_EVIDENCE } from './chairEvidence.js';
import { DEPTH_EVIDENCE } from './depthEvidence.js';
import { FERRY_EVIDENCE } from './ferryEvidence.js';
import { PATH_EVIDENCE } from './pathEvidence.js';
import { RIVER_EVIDENCE } from './riverEvidence.js';
import { STANDING_EVIDENCE } from './standingEvidence.js';
import { STEPS_EVIDENCE } from './stepsEvidence.js';
import { STONE_EVIDENCE } from './stoneEvidence.js';
import { WIND_EVIDENCE } from './windEvidence.js';

export const EVIDENCE = Object.freeze({
  ...WIND_EVIDENCE,
  ...RIVER_EVIDENCE,
  ...STONE_EVIDENCE,
  ...DEPTH_EVIDENCE,
  ...CHAIR_EVIDENCE,
  ...BANK_EVIDENCE,
  ...STEPS_EVIDENCE,
  ...PATH_EVIDENCE,
  ...STANDING_EVIDENCE,
  ...FERRY_EVIDENCE,
});
