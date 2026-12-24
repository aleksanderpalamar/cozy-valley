import assert from 'node:assert/strict';
import { test } from 'node:test';
import { createGameState } from '../src/domain/gameState.js';
import { addItem } from '../src/domain/inventory.js';
import { ItemId } from '../src/domain/items.js';
import { QuestId, acceptQuest, completeQuest } from '../src/domain/quests.js';
import { summarizeActiveQuests } from '../src/village/questSummaries.js';

test('o resumo mostra só missões ativas, com progresso e destino da entrega', () => {
  const accepted = acceptQuest(createGameState(), QuestId.SOUP).state;
  const { inventory } = addItem(accepted.inventory, ItemId.RADISH, 3);
  const ready = { ...accepted, inventory };

  assert.deepEqual(summarizeActiveQuests(createGameState()), []);
  assert.deepEqual(summarizeActiveQuests(accepted), [
    { title: 'Sopa de rabanete', objective: 'Rabanete: 0/3', isReady: false },
  ]);
  assert.deepEqual(summarizeActiveQuests(ready), [
    { title: 'Sopa de rabanete', objective: 'Entregue para Dona Amora', isReady: true },
  ]);
  assert.deepEqual(summarizeActiveQuests(completeQuest(ready, QuestId.SOUP).state), []);
});
