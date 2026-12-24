import { NPCS } from '../domain/npcs.js';
import { QUESTS, QuestStatus, resolveQuestProgress, resolveQuestStatus } from '../domain/quests.js';
import { ITEM_CATALOG } from '../itemCatalog.js';

const summarize = (state, questId) => {
  const { title, giver, delivery } = QUESTS[questId];
  const { current, required } = resolveQuestProgress(state, questId);
  const isReady = current === required;
  const objective = isReady
    ? `Entregue para ${NPCS[giver].name}`
    : `${ITEM_CATALOG[delivery.itemId].name}: ${current}/${required}`;
  return { title, objective, isReady };
};

export const summarizeActiveQuests = (state) =>
  Object.keys(QUESTS)
    .filter((questId) => resolveQuestStatus(state, questId) === QuestStatus.ACTIVE)
    .map((questId) => summarize(state, questId));
