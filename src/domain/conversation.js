import { Karma, Reputation, resolveKarma, resolveReputation } from './bondLevels.js';
import { listBondOptions } from './bonding.js';
import { findNextChapter, findPendingChapter } from './chapters.js';
import { isMet, resolvePage } from './conditions.js';
import { ConversationAction, createOption } from './conversationOptions.js';
import { NPC_LINES, QUEST_LINES } from './dialogueLines.js';
import { findFestiveLine, isFestive, listFestiveLines } from './festival/festiveTalk.js';
import { listInquiryOptions } from './inquiry/inquiryTalk.js';
import { resolveIntroduction } from './introductions.js';
import { BOOK_LINES } from './lore/bookLines.js';
import { BOND_TALK } from './lore/bondTalk.js';
import { CARE_LINES } from './lore/careLines.js';
import { FOREST_LINES } from './lore/forest/forestLines.js';
import { VISIT_LINES } from './lore/cemetery/visitLines.js';
import { CHAPTERS } from './lore/chapters.js';
import { SEASON_LINES } from './lore/seasonLines.js';
import { CIRCLE_LINES } from './lore/circleLines.js';
import { INQUIRY_LINES } from './lore/inquiries/inquiryLines.js';
import { LEGEND_LINES } from './lore/legends/legendLines.js';
import { STORY_LINES } from './lore/storyLines.js';
import { isCantinaOpen } from './dining/mealTimes.js';
import { findLowNeed } from './needs.js';
import { NPCS, NpcId } from './npcs.js';
import { QUESTS, QuestStatus, canDeliver, resolveQuestStatus } from './quests.js';
import { RegionId } from './regionIds.js';
import { DAY_MINUTES } from './time/timeConfig.js';

const HALF_DAY = DAY_MINUTES / 2;

export const NpcMark = Object.freeze({
  OFFER: 'offer',
  READY: 'ready',
});

export { ConversationAction, createOption };

const listOpenQuests = (state, npcId, status) =>
  Object.keys(QUESTS).filter(
    (questId) => QUESTS[questId].giver === npcId && resolveQuestStatus(state, questId) === status,
  );

const findOpenQuest = (state, npcId) => {
  const active = listOpenQuests(state, npcId, QuestStatus.ACTIVE);
  const [ready] = active.filter((questId) => canDeliver(state, questId));
  const [offered] = listOpenQuests(state, npcId, QuestStatus.AVAILABLE);
  return ready ?? offered ?? active[0] ?? null;
};

const listBondLines = (state, npcId, karma) => {
  const { friend, dear } = BOND_TALK[npcId];
  const isFriend = resolveReputation(state, npcId).from >= Reputation.FRIEND.from;
  return [
    ...(isFriend ? [{ text: friend }] : []),
    ...(karma === Karma.BLOOM ? [{ text: dear }] : []),
  ];
};

const resolveIdleText = (state, npcId, scene) => {
  const karma = resolveKarma(state, npcId);
  if (karma === Karma.KNOT) return BOND_TALK[npcId].hurt;
  const lowNeed = findLowNeed(state.needs);
  if (lowNeed !== null) return CARE_LINES[npcId][lowNeed];
  const gossip = findFestiveLine(state, npcId);
  if (gossip !== null) return gossip;
  const lines = [
    resolvePage(state, NPC_LINES[npcId].idle, scene),
    ...STORY_LINES[npcId].filter(({ when }) => isMet(state, when, scene)),
    ...SEASON_LINES[npcId].filter(({ when }) => isMet(state, when)),
    ...CIRCLE_LINES[npcId].filter(({ when }) => isMet(state, when)),
    ...BOOK_LINES[npcId].filter(({ when }) => isMet(state, when)),
    ...LEGEND_LINES[npcId].filter(({ when }) => isMet(state, when)),
    ...INQUIRY_LINES[npcId].filter(({ when }) => isMet(state, when)),
    ...VISIT_LINES[npcId].filter(({ when }) => isMet(state, when, scene)),
    ...FOREST_LINES[npcId].filter(({ when }) => isMet(state, when, scene)),
    ...listFestiveLines(state, npcId),
    ...listBondLines(state, npcId, karma),
  ];
  const halfDays = 2 * state.clock.day + Math.floor(state.clock.minutes / HALF_DAY);
  return lines[halfDays % lines.length].text;
};

const listStories = (state, npcId, scene) => {
  const pending = findPendingChapter(state, npcId);
  const next = findNextChapter(state, npcId, scene);
  const hear = (label, chapterId, page) =>
    createOption(label, ConversationAction.HEAR, { chapterId, page });
  return [
    ...(next ? [hear(`Ouvir: ${next.title}`, next.id, 0)] : []),
    ...(pending
      ? [hear('Sobre aquela pergunta…', pending.id, CHAPTERS[pending.id].pages.length - 1)]
      : []),
  ];
};

const resolveQuestTopic = (state, questId) => {
  const lines = QUEST_LINES[questId];
  if (resolveQuestStatus(state, questId) === QuestStatus.AVAILABLE) {
    const accept = createOption('Aceitar missão', ConversationAction.ACCEPT_QUEST, { questId });
    return { text: lines.offer, options: [accept] };
  }
  if (!canDeliver(state, questId)) return { text: lines.waiting, options: [] };
  const deliver = createOption(lines.deliver ?? 'Entregar', ConversationAction.DELIVER_QUEST, { questId });
  return { text: lines.ready, options: [deliver] };
};

const listMenuOptions = ({ clock }, npcId, { regionId }) => {
  if (npcId !== NpcId.AMORA || regionId !== RegionId.CANTINA || !isCantinaOpen(clock)) return [];
  return [
    createOption('Fazer um pedido', ConversationAction.ORDER_MEAL),
    createOption('Consultar o cardápio', ConversationAction.OPEN_MENU),
  ];
};

export const resolveConversation = (state, npcId, scene = {}) => {
  if (!state.metNpcs.includes(npcId)) return resolveIntroduction(state, npcId);

  const questId = findOpenQuest(state, npcId);
  const topic = questId
    ? resolveQuestTopic(state, questId)
    : { text: resolveIdleText(state, npcId, scene), options: [] };
  const shop = NPCS[npcId].isMerchant
    ? [createOption('Ver mercadorias', ConversationAction.OPEN_SHOP)]
    : [];
  const chat = [
    createOption(isFestive(state, npcId) ? 'E a festa?' : 'E o seu dia?', ConversationAction.ASK_DAY),
    createOption('Conversar', ConversationAction.ASK),
  ];
  return {
    text: topic.text,
    options: [
      ...topic.options,
      ...shop,
      ...listMenuOptions(state, npcId, scene),
      ...listInquiryOptions(state, npcId),
      ...listStories(state, npcId, scene),
      ...listBondOptions(state, npcId),
      ...chat,
      createOption('Até logo', ConversationAction.CLOSE),
    ],
  };
};

export const resolveNpcMark = (state, npcId) => {
  const questId = findOpenQuest(state, npcId);
  if (questId === null) return null;
  if (resolveQuestStatus(state, questId) === QuestStatus.AVAILABLE) return NpcMark.OFFER;
  return canDeliver(state, questId) ? NpcMark.READY : null;
};
