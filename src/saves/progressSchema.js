import { isMet } from '../domain/conditions.js';
import { QUESTS, QuestId, QuestStatus } from '../domain/quests.js';
import { isKnown, isRecord } from './schemaChecks.js';

const STORED_QUEST_STATUSES = Object.freeze([QuestStatus.ACTIVE, QuestStatus.COMPLETED]);

export const isQuestLog = (quests) =>
  isRecord(quests) &&
  Object.entries(quests).every(
    ([questId, status]) => isKnown(QuestId, questId) && STORED_QUEST_STATUSES.includes(status),
  );

const isReachable = (data) => ([questId, status]) => {
  const { requires, goal } = QUESTS[questId];
  if (!isMet(data, { completed: requires.completed ?? [] })) return false;
  return goal === null || status !== QuestStatus.COMPLETED || isMet(data, goal.when);
};

const hasPassed = ({ clock }) => (day) => day <= clock.day;

export const isProgressCoherent = (data) =>
  Object.entries(data.quests).every(isReachable(data)) &&
  Object.values(data.story.heard).every(hasPassed(data)) &&
  Object.values(data.bonds.days).every(hasPassed(data));
