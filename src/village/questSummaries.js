import { isMet } from '../domain/conditions.js';
import { countItem } from '../domain/inventory.js';
import { NPCS } from '../domain/npcs.js';
import { QUESTS, QuestStatus, resolveQuestProgress, resolveQuestStatus } from '../domain/quests.js';
import { ITEM_CATALOG } from '../itemCatalog.js';

const describeNeeds = ({ inventory }, needs) =>
  needs
    .map(({ itemId, quantity }) => {
      const owned = Math.min(countItem(inventory, itemId), quantity);
      return `${ITEM_CATALOG[itemId].name} ${owned}/${quantity}`;
    })
    .join(' · ');

const describeGoal = (state, { text, steps }) => {
  const step = steps.find(({ when }) => !isMet(state, when));
  return step ? `${step.text}: ${describeNeeds(state, step.needs)}` : text;
};

export const summarizeQuest = (state, questId) => {
  const { title, giver, delivery, goal } = QUESTS[questId];
  const { current, required } = resolveQuestProgress(state, questId);
  const isReady = current === required;
  if (isReady) {
    const verb = goal ? 'Conte para' : 'Entregue para';
    return { title, objective: `${verb} ${NPCS[giver].name}`, isReady };
  }
  const objective = goal
    ? describeGoal(state, goal)
    : `${ITEM_CATALOG[delivery.itemId].name}: ${current}/${required}`;
  return { title, objective, isReady };
};

export const summarizeActiveQuests = (state) =>
  Object.keys(QUESTS)
    .filter((questId) => resolveQuestStatus(state, questId) === QuestStatus.ACTIVE)
    .map((questId) => summarizeQuest(state, questId));
