import { NPCS } from '../domain/npcs.js';
import { QUESTS, QuestStatus, resolveQuestProgress, resolveQuestStatus } from '../domain/quests.js';
import { ITEM_CATALOG } from '../itemCatalog.js';

export const summarizeQuest = (state, questId) => {
  const { title, giver, delivery, goal } = QUESTS[questId];
  const { current, required } = resolveQuestProgress(state, questId);
  const isReady = current === required;
  if (isReady) {
    const verb = goal ? 'Conte para' : 'Entregue para';
    return { title, objective: `${verb} ${NPCS[giver].name}`, isReady };
  }
  const objective = goal?.text ?? `${ITEM_CATALOG[delivery.itemId].name}: ${current}/${required}`;
  return { title, objective, isReady };
};

export const summarizeActiveQuests = (state) =>
  Object.keys(QUESTS)
    .filter((questId) => resolveQuestStatus(state, questId) === QuestStatus.ACTIVE)
    .map((questId) => summarizeQuest(state, questId));
