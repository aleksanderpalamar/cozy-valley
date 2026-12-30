import { ANCESTOR_KNOWLEDGE } from './cemetery/ancestorKnowledge.js';
import { FOREST_KNOWLEDGE } from './forest/forestKnowledge.js';
import { SEA_KNOWLEDGE } from './sea/seaKnowledge.js';
import { STORY_KNOWLEDGE } from './storyKnowledge.js';
import { VILLAGE_KNOWLEDGE } from './villageKnowledge.js';
import { WILDS_KNOWLEDGE } from './wildsKnowledge.js';

export { Stance } from './stance.js';

const EARLIER = Object.freeze({ ...VILLAGE_KNOWLEDGE, ...WILDS_KNOWLEDGE });

export const KNOWLEDGE = Object.freeze(
  Object.fromEntries(
    Object.entries(EARLIER).map(([npcId, subjects]) => [
      npcId,
      Object.freeze({ ...subjects, ...STORY_KNOWLEDGE[npcId], ...ANCESTOR_KNOWLEDGE[npcId], ...FOREST_KNOWLEDGE[npcId], ...SEA_KNOWLEDGE[npcId] }),
    ]),
  ),
);

export const findSubjects = ({ exploration }, npcId) =>
  Object.keys(KNOWLEDGE[npcId]).filter(
    (factId) => KNOWLEDGE[npcId][factId].isVolunteered || exploration.facts.includes(factId),
  );
