import { NPC_LINES, QUEST_LINES } from './dialogueLines.js';
import { NPCS } from './npcs.js';
import { QUESTS, QuestStatus, canDeliver, resolveQuestStatus } from './quests.js';

export const ConversationAction = Object.freeze({
  CONTINUE: 'continue',
  ACCEPT_QUEST: 'accept-quest',
  DELIVER_QUEST: 'deliver-quest',
  OPEN_SHOP: 'open-shop',
  BUY: 'buy',
  SELL: 'sell',
  CLOSE: 'close',
});

export const NpcMark = Object.freeze({
  OFFER: 'offer',
  READY: 'ready',
});

export const createOption = (label, type, details = {}) => ({ label, action: { type, ...details } });

const findOpenQuest = (state, npcId) =>
  Object.keys(QUESTS).find(
    (questId) =>
      QUESTS[questId].giver === npcId &&
      [QuestStatus.AVAILABLE, QuestStatus.ACTIVE].includes(resolveQuestStatus(state, questId)),
  ) ?? null;

const resolveIdleText = ({ quests }, npcId) => {
  const { idle } = NPC_LINES[npcId];
  const completed = Object.values(quests).filter((status) => status === QuestStatus.COMPLETED);
  return idle[Math.min(completed.length, idle.length - 1)];
};

const resolveQuestTopic = (state, questId) => {
  const lines = QUEST_LINES[questId];
  if (resolveQuestStatus(state, questId) === QuestStatus.AVAILABLE) {
    const accept = createOption('Aceitar missão', ConversationAction.ACCEPT_QUEST, { questId });
    return { text: lines.offer, options: [accept] };
  }
  if (!canDeliver(state, questId)) return { text: lines.waiting, options: [] };
  const deliver = createOption('Entregar', ConversationAction.DELIVER_QUEST, { questId });
  return { text: lines.ready, options: [deliver] };
};

export const resolveConversation = (state, npcId) => {
  if (!state.metNpcs.includes(npcId)) {
    return {
      text: NPC_LINES[npcId].intro,
      options: [createOption('Continuar', ConversationAction.CONTINUE)],
    };
  }

  const questId = findOpenQuest(state, npcId);
  const topic = questId
    ? resolveQuestTopic(state, questId)
    : { text: resolveIdleText(state, npcId), options: [] };
  const shop = NPCS[npcId].isMerchant
    ? [createOption('Ver mercadorias', ConversationAction.OPEN_SHOP)]
    : [];
  return {
    text: topic.text,
    options: [...topic.options, ...shop, createOption('Até logo', ConversationAction.CLOSE)],
  };
};

export const resolveNpcMark = (state, npcId) => {
  const questId = findOpenQuest(state, npcId);
  if (questId === null) return null;
  if (resolveQuestStatus(state, questId) === QuestStatus.AVAILABLE) return NpcMark.OFFER;
  return canDeliver(state, questId) ? NpcMark.READY : null;
};
