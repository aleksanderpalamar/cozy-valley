import { DEPTH_EVIDENCE } from './depthEvidence.js';
import { RIVER_EVIDENCE } from './riverEvidence.js';
import { STONE_EVIDENCE } from './stoneEvidence.js';
import { WIND_EVIDENCE } from './windEvidence.js';

export const EVIDENCE = Object.freeze({
  ...WIND_EVIDENCE,
  ...RIVER_EVIDENCE,
  ...STONE_EVIDENCE,
  ...DEPTH_EVIDENCE,
});
