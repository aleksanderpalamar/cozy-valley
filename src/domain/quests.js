import { earnCoins } from './commerce.js';
import { isMet } from './conditions.js';
import { learnFacts } from './exploration.js';
import { FailureReason, failure } from './failureReason.js';
import { countItem, removeItem } from './inventory.js';
import { ItemId } from './items.js';
import { REPAIR_STEPS } from './lighthouse/repairSteps.js';
import { ClueId } from './legends/legendIds.js';
import { SpeciesId } from './livestock.js';
import { pickUp } from './load.js';
import { FactId } from './lore/facts.js';
import { ChapterId, ChoiceId } from './lore/storyIds.js';
import { NpcId } from './npcs.js';
import { QuestId, QuestStatus } from './questIds.js';

export { QuestId, QuestStatus };

const items = (itemId, quantity) => Object.freeze({ itemId, quantity });

const quest = ({ title, giver, delivery = null, goal = null, coins = 0, requires = {}, starting = [], gifts = [], facts = [] }) =>
  Object.freeze({
    title,
    giver,
    delivery,
    goal,
    requires: Object.freeze(requires),
    startingItems: Object.freeze(starting),
    reward: Object.freeze({
      coins,
      items: Object.freeze(gifts),
      facts: Object.freeze(facts),
    }),
  });

const goal = (text, when, steps = []) => Object.freeze({ text, when: Object.freeze(when), steps });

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
    goal: goal('Prenda o badalo no sino das ruínas e toque', { facts: [FactId.BELL_VOICE] }),
    coins: 100,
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
  [QuestId.TABLE]: quest({
    title: 'Uma mesa para três',
    giver: NpcId.AMORA,
    requires: { heard: [ChapterId.AMORA_SUNDAYS] },
    goal: goal('Leve o convite à Cora, na praia', { heard: [ChapterId.CORA_INVITE] }),
  }),
  [QuestId.VERSIONS]: quest({
    title: 'Duas versões da mesma noite',
    giver: NpcId.NILO,
    requires: { heard: [ChapterId.NILO_PLATES] },
    goal: goal('Leve o prato à Celina, na biblioteca', { heard: [ChapterId.CELINA_PLATE] }),
    facts: [FactId.LAST_SUPPER],
  }),
  [QuestId.BOX]: quest({
    title: 'A caixinha vazia',
    giver: NpcId.BENTO,
    requires: { heard: [ChapterId.BENTO_BOX] },
    goal: goal('Leve a caixinha ao Breu, na gruta', { heard: [ChapterId.BREU_BOX] }),
  }),
  [QuestId.REPLY]: quest({
    title: 'Resposta para o mar',
    giver: NpcId.PINGO,
    requires: { facts: [FactId.BELL_VOICE, FactId.BOTTLE_LETTER] },
    goal: goal('Escreva a resposta na garrafa da praia', { decided: [ChoiceId.BOTTLE_REPLY] }),
    facts: [FactId.FAR_SHORE],
  }),
  [QuestId.LAST_LANTERN]: quest({
    title: 'A lanterna que falta',
    giver: NpcId.BREU,
    requires: { facts: [FactId.LAST_NAME, FactId.FARM_ROOTS] },
    goal: goal('Visite a parede dos nomes, na gruta', { decided: [ChoiceId.LAST_LANTERN] }),
  }),
  [QuestId.LOOSE_PAGES]: quest({
    title: 'O caderno número quinze',
    giver: NpcId.TICO,
    requires: { clues: [ClueId.FIRST_PAGE] },
    goal: goal('Ache três folhas do caderno de causos', { pages: 3 }),
  }),
  [QuestId.LIGHTHOUSE]: quest({
    title: 'Uma luz para a Maré Mansa',
    giver: NpcId.PINGO,
    requires: { facts: [FactId.SEA_LANTERN] },
    goal: goal('Acenda a luz, no alto do farol', { facts: [FactId.GENTLE_LIGHT] }, REPAIR_STEPS),
    coins: 180,
  }),
});

export const resolveQuestStatus = (state, questId) => {
  if (!Object.hasOwn(QUESTS, questId)) return QuestStatus.LOCKED;
  if (state.quests[questId]) return state.quests[questId];
  return isMet(state, QUESTS[questId].requires) ? QuestStatus.AVAILABLE : QuestStatus.LOCKED;
};

export const resolveQuestProgress = (state, questId) => {
  const { goal, delivery } = QUESTS[questId];
  if (goal) return { current: Number(isMet(state, goal.when)), required: 1 };
  const { itemId, quantity } = delivery;
  return { current: Math.min(countItem(state.inventory, itemId), quantity), required: quantity };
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

const handOver = (inventory, delivery) =>
  delivery === null
    ? { ok: true, inventory }
    : removeItem(inventory, delivery.itemId, delivery.quantity);

export const completeQuest = (state, questId) => {
  if (resolveQuestStatus(state, questId) !== QuestStatus.ACTIVE) {
    return failure(FailureReason.QUEST_NOT_ACTIVE);
  }
  if (QUESTS[questId].goal && !canDeliver(state, questId)) {
    return failure(FailureReason.QUEST_NOT_ACTIVE);
  }
  const { delivery, reward } = QUESTS[questId];
  const removal = handOver(state.inventory, delivery);
  if (!removal.ok) return removal;
  const addition = pickUp(state, reward.items, removal.inventory);
  if (!addition.ok) return addition;

  return withQuestStatus(learnFacts(state, reward.facts), questId, QuestStatus.COMPLETED, {
    inventory: addition.inventory,
    economy: earnCoins(state.economy, reward.coins),
  });
};
