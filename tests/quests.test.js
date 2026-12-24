import assert from 'node:assert/strict';
import { test } from 'node:test';
import { FailureReason } from '../src/domain/failureReason.js';
import { createGameState } from '../src/domain/gameState.js';
import { MAX_STACK, addItem, countItem, createInventory } from '../src/domain/inventory.js';
import { ItemId } from '../src/domain/items.js';
import {
  QUESTS,
  QuestId,
  QuestStatus,
  acceptQuest,
  canDeliver,
  completeQuest,
  resolveQuestProgress,
  resolveQuestStatus,
} from '../src/domain/quests.js';

const { SOUP, LANTERN } = QuestId;
const give = (state, itemId, quantity) => ({
  ...state,
  inventory: addItem(state.inventory, itemId, quantity).inventory,
});
const accepted = () => acceptQuest(createGameState(), SOUP).state;
const ready = () => give(accepted(), ItemId.RADISH, 3);
const fullInventory = (quantities) =>
  createInventory(quantities.length, quantities);

test('a primeira missão começa disponível e a segunda, bloqueada', () => {
  const state = createGameState();

  assert.equal(resolveQuestStatus(state, SOUP), QuestStatus.AVAILABLE);
  assert.equal(resolveQuestStatus(state, LANTERN), QuestStatus.LOCKED);
  assert.equal(acceptQuest(state, LANTERN).reason, FailureReason.QUEST_NOT_AVAILABLE);
});

test('aceitar ativa a missão e entrega as sementes necessárias', () => {
  const state = accepted();

  assert.equal(resolveQuestStatus(state, SOUP), QuestStatus.ACTIVE);
  assert.equal(countItem(state.inventory, ItemId.RADISH_SEEDS), 3);
});

test('aceitar duas vezes não repete as sementes', () => {
  assert.deepEqual(acceptQuest(accepted(), SOUP), {
    ok: false,
    reason: FailureReason.QUEST_NOT_AVAILABLE,
  });
});

test('o progresso acompanha o inventário sem passar do pedido', () => {
  const progress = [0, 2, 5].map((quantity) => {
    const state = quantity > 0 ? give(accepted(), ItemId.RADISH, quantity) : accepted();
    return resolveQuestProgress(state, SOUP);
  });

  assert.deepEqual(progress, [
    { current: 0, required: 3 },
    { current: 2, required: 3 },
    { current: 3, required: 3 },
  ]);
});

test('não entrega sem todos os itens nem antes de aceitar', () => {
  const incomplete = give(accepted(), ItemId.RADISH, 2);
  const notAccepted = give(createGameState(), ItemId.RADISH, 3);

  assert.equal(canDeliver(incomplete, SOUP), false);
  assert.equal(completeQuest(incomplete, SOUP).reason, FailureReason.NOT_ENOUGH_ITEMS);
  assert.equal(completeQuest(notAccepted, SOUP).reason, FailureReason.QUEST_NOT_ACTIVE);
});

test('concluir consome os itens, paga a recompensa e libera a próxima', () => {
  const before = ready();
  const { reward } = QUESTS[SOUP];
  const { state } = completeQuest(before, SOUP);

  assert.equal(canDeliver(before, SOUP), true);
  assert.equal(countItem(state.inventory, ItemId.RADISH), 0);
  assert.equal(state.economy.balance, before.economy.balance + reward.coins);
  reward.items.forEach(({ itemId, quantity }) =>
    assert.equal(
      countItem(state.inventory, itemId),
      countItem(before.inventory, itemId) + quantity,
    ),
  );
  assert.equal(resolveQuestStatus(state, SOUP), QuestStatus.COMPLETED);
  assert.equal(resolveQuestStatus(state, LANTERN), QuestStatus.AVAILABLE);
});

test('uma missão concluída não aceita nova entrega nem paga de novo', () => {
  const completed = give(completeQuest(ready(), SOUP).state, ItemId.RADISH, 3);

  assert.equal(completeQuest(completed, SOUP).reason, FailureReason.QUEST_NOT_ACTIVE);
  assert.equal(acceptQuest(completed, SOUP).reason, FailureReason.QUEST_NOT_AVAILABLE);
});

test('sem espaço para a recompensa, nada é consumido', () => {
  const state = {
    ...ready(),
    inventory: fullInventory([
      { itemId: ItemId.RADISH, quantity: 4 },
      { itemId: ItemId.TURNIP, quantity: MAX_STACK },
    ]),
  };

  assert.deepEqual(completeQuest(state, SOUP), {
    ok: false,
    reason: FailureReason.INVENTORY_FULL,
  });
  assert.equal(countItem(state.inventory, ItemId.RADISH), 4);
});
