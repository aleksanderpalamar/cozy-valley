import { isMet } from '../conditions.js';
import { EVIDENCE } from '../lore/inquiries/evidence.js';
import { isStarted } from './inquiry.js';

const OPENINGS = Object.freeze(Object.entries(EVIDENCE).filter(([, { isOpening }]) => isOpening));

export const findOpening = (state, regionId) =>
  OPENINGS.find(
    ([, evidence]) =>
      evidence.regionId === regionId && !isStarted(state, evidence.caseId) && isMet(state, evidence.when),
  )?.[0] ?? null;
