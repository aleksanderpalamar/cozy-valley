import { earnCoins } from './commerce.js';
import { FailureReason, failure } from './failureReason.js';
import { addItems, countItem, removeItem } from './inventory.js';
import { ItemId } from './items.js';
import { NpcId } from './npcs.js';

export const QuestId = Object.freeze({
  SOUP: 'soup',
  LANTERN: 'lantern',
});

export const QuestStatus = Object.freeze({
  LOCKED: 'locked',
  AVAILABLE: 'available',
  ACTIVE: 'active',
  COMPLETED: 'completed',
});

export const QUESTS = Object.freeze({
  [QuestId.SOUP]: Object.freeze({
    title: 'Sopa de rabanete',
    giver: NpcId.AMORA,
    requires: Object.freeze([]),
    startingItems: Object.freeze([{ itemId: ItemId.RADISH_SEEDS, quantity: 3 }]),
    delivery: Object.freeze({ itemId: ItemId.RADISH, quantity: 3 }),
    reward: Object.freeze({
      coins: 60,
      items: Object.freeze([{ itemId: ItemId.PUMPKIN_SEEDS, quantity: 2 }]),
    }),
  }),
  [QuestId.LANTERN]: Object.freeze({
    title: 'A lanterna do Tico',
    giver: NpcId.TICO,
    requires: Object.freeze([QuestId.SOUP]),
    startingItems: Object.freeze([]),
    delivery: Object.freeze({ itemId: ItemId.PUMPKIN, quantity: 1 }),
    reward: Object.freeze({
      coins: 90,
      items: Object.freeze([{ itemId: ItemId.TURNIP_SEEDS, quantity: 5 }]),
    }),
  }),
});

export const resolveQuestStatus = ({ quests }, questId) => {
  if (quests[questId]) return quests[questId];
  const isUnlocked = QUESTS[questId].requires.every(
    (required) => quests[required] === QuestStatus.COMPLETED,
  );
  return isUnlocked ? QuestStatus.AVAILABLE : QuestStatus.LOCKED;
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
  const addition = addItems(state.inventory, QUESTS[questId].startingItems);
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
  const addition = addItems(removal.inventory, reward.items);
  if (!addition.ok) return addition;

  return withQuestStatus(state, questId, QuestStatus.COMPLETED, {
    inventory: addition.inventory,
    economy: earnCoins(state.economy, reward.coins),
  });
};
