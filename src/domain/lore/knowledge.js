import { VILLAGE_KNOWLEDGE } from './villageKnowledge.js';
import { WILDS_KNOWLEDGE } from './wildsKnowledge.js';

export { Stance } from './stance.js';

export const KNOWLEDGE = Object.freeze({ ...VILLAGE_KNOWLEDGE, ...WILDS_KNOWLEDGE });

export const findSubjects = ({ exploration }, npcId) =>
  Object.keys(KNOWLEDGE[npcId]).filter(
    (factId) => KNOWLEDGE[npcId][factId].isVolunteered || exploration.facts.includes(factId),
  );
