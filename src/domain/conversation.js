import { resolvePage } from './conditions.js';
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
  ADOPT: 'adopt',
  ASK: 'ask',
  ASK_DAY: 'ask-day',
  ASK_SUBJECT: 'ask-subject',
  ASK_NEIGHBOR: 'ask-neighbor',
  TALK: 'talk',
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

const resolveIdleText = (state, npcId, scene) =>
  resolvePage(state, NPC_LINES[npcId].idle, scene).text;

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

export const resolveConversation = (state, npcId, scene = {}) => {
  if (!state.metNpcs.includes(npcId)) {
    return {
      text: NPC_LINES[npcId].intro,
      options: [createOption('Continuar', ConversationAction.CONTINUE)],
    };
  }

  const questId = findOpenQuest(state, npcId);
  const topic = questId
    ? resolveQuestTopic(state, questId)
    : { text: resolveIdleText(state, npcId, scene), options: [] };
  const shop = NPCS[npcId].isMerchant
    ? [createOption('Ver mercadorias', ConversationAction.OPEN_SHOP)]
    : [];
  const chat = [
    createOption('E o seu dia?', ConversationAction.ASK_DAY),
    createOption('Conversar', ConversationAction.ASK),
  ];
  return {
    text: topic.text,
    options: [...topic.options, ...shop, ...chat, createOption('Até logo', ConversationAction.CLOSE)],
  };
};

export const resolveNpcMark = (state, npcId) => {
  const questId = findOpenQuest(state, npcId);
  if (questId === null) return null;
  if (resolveQuestStatus(state, questId) === QuestStatus.AVAILABLE) return NpcMark.OFFER;
  return canDeliver(state, questId) ? NpcMark.READY : null;
};
