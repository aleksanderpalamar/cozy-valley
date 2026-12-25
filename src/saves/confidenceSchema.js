import { Topic, isTopicDisclosed } from '../domain/acquaintance.js';
import { NpcId } from '../domain/npcs.js';
import { isKnown, isRecord } from './schemaChecks.js';

const isHeardList = (heard) =>
  Array.isArray(heard) &&
  heard.every((topic) => isKnown(Topic, topic)) &&
  new Set(heard).size === heard.length;

export const areConfidences = (confidences) =>
  isRecord(confidences) &&
  Object.entries(confidences).every(
    ([npcId, heard]) => isKnown(NpcId, npcId) && isHeardList(heard),
  );

export const areConfidencesCoherent = ({ confidences, metNpcs, protagonist }) =>
  Object.entries(confidences).every(
    ([npcId, heard]) =>
      metNpcs.includes(npcId) && heard.every((topic) => isTopicDisclosed(protagonist, topic)),
  );
