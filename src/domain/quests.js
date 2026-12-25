import { earnCoins } from './commerce.js';
import { isMet } from './conditions.js';
import { learnFacts } from './exploration.js';
import { FailureReason, failure } from './failureReason.js';
import { countItem, removeItem } from './inventory.js';
import { ItemId } from './items.js';
import { SpeciesId } from './livestock.js';
import { pickUp } from './load.js';
import { FactId } from './lore/facts.js';
import { NpcId } from './npcs.js';
import { QuestId, QuestStatus } from './questIds.js';

export { QuestId, QuestStatus };

const items = (itemId, quantity) => Object.freeze({ itemId, quantity });

const quest = ({ title, giver, delivery, coins, requires = {}, starting = [], gifts = [], facts = [] }) =>
  Object.freeze({
    title,
    giver,
    delivery,
    requires: Object.freeze(requires),
    startingItems: Object.freeze(starting),
    reward: Object.freeze({
      coins,
      items: Object.freeze(gifts),
      facts: Object.freeze(facts),
    }),
  });

export const QUESTS = Object.freeze({
  [QuestId.SOUP]: quest({
    title: 'Sopa de rabanete',
    giver: NpcId.AMORA,
    starting: [items(ItemId.RADISH_SEEDS, 3)],
    delivery: items(ItemId.RADISH, 3),
    coins: 60,
    gifts: [items(ItemId.PUMPKIN_SEEDS, 2)],
  }),
  [QuestId.LANTERN]: quest({
    title: 'A lanterna do Tico',
    giver: NpcId.TICO,
    requires: { completed: [QuestId.SOUP] },
    delivery: items(ItemId.PUMPKIN, 1),
    coins: 90,
    gifts: [items(ItemId.TURNIP_SEEDS, 5)],
  }),
  [QuestId.NECKLACE]: quest({
    title: 'Um colar para a vovó',
    giver: NpcId.PINGO,
    delivery: items(ItemId.SHELL, 5),
    coins: 45,
    gifts: [items(ItemId.RADISH_SEEDS, 3)],
  }),
  [QuestId.TUNNEL]: quest({
    title: 'Luz para o túnel',
    giver: NpcId.BREU,
    delivery: items(ItemId.GLOW_CAP, 4),
    coins: 50,
    gifts: [items(ItemId.DEW_CRYSTAL, 1)],
  }),
  [QuestId.BELL]: quest({
    title: 'A voz de Alto-Lume',
    giver: NpcId.NILO,
    requires: { facts: [FactId.SILENT_BELL] },
    delivery: items(ItemId.BELL_TONGUE, 1),
    coins: 100,
    facts: [FactId.BELL_VOICE],
  }),
  [QuestId.CAKE]: quest({
    title: 'Bolo de domingo',
    giver: NpcId.AMORA,
    requires: { completed: [QuestId.SOUP], raises: SpeciesId.HEN },
    delivery: items(ItemId.EGG, 2),
    coins: 70,
    gifts: [items(ItemId.FEED, 4)],
  }),
  [QuestId.CATCH]: quest({
    title: 'O peixe que brilha',
    giver: NpcId.PINGO,
    requires: { completed: [QuestId.NECKLACE], carries: ItemId.FISHING_ROD },
    delivery: items(ItemId.TIDE_SARDINE, 2),
    coins: 55,
    gifts: [items(ItemId.ROPE, 2)],
  }),
});

export const resolveQuestStatus = (state, questId) => {
  if (state.quests[questId]) return state.quests[questId];
  return isMet(state, QUESTS[questId].requires) ? QuestStatus.AVAILABLE : QuestStatus.LOCKED;
};

export const resolveQuestProgress = ({ inventory }, questId) => {
  const { itemId, quantity } = QUESTS[questId].delivery;
  return { current: Math.min(countItem(inventory, itemId), quantity), required: quantity };
};

export const canDeliver = (state, questId) => {
  const { current, required } = resolveQuestProgress(state, questId);
  return resolveQuestStatus(state, questId) === QuestStatus.ACTIVE && current === required;
};

const withQuestStatus = (state, questId, status, changes) => ({
  ok: true,
  state: { ...state, ...changes, quests: { ...state.quests, [questId]: status } },
});

export const acceptQuest = (state, questId) => {
  if (resolveQuestStatus(state, questId) !== QuestStatus.AVAILABLE) {
    return failure(FailureReason.QUEST_NOT_AVAILABLE);
  }
  const addition = pickUp(state, QUESTS[questId].startingItems);
  if (!addition.ok) return addition;
  return withQuestStatus(state, questId, QuestStatus.ACTIVE, { inventory: addition.inventory });
};

export const completeQuest = (state, questId) => {
  if (resolveQuestStatus(state, questId) !== QuestStatus.ACTIVE) {
    return failure(FailureReason.QUEST_NOT_ACTIVE);
  }
  const { delivery, reward } = QUESTS[questId];
  const removal = removeItem(state.inventory, delivery.itemId, delivery.quantity);
  if (!removal.ok) return removal;
  const addition = pickUp(state, reward.items, removal.inventory);
  if (!addition.ok) return addition;

  return withQuestStatus(learnFacts(state, reward.facts), questId, QuestStatus.COMPLETED, {
    inventory: addition.inventory,
    economy: earnCoins(state.economy, reward.coins),
  });
};
