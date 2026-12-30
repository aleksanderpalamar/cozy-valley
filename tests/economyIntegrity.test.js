import assert from 'node:assert/strict';
import { test } from 'node:test';
import { buyItem, earnCoins, sellItem } from '../src/domain/commerce.js';
import { build } from '../src/domain/construction.js';
import { craft } from '../src/domain/crafting.js';
import { gather } from '../src/domain/exploration.js';
import { FailureReason } from '../src/domain/failureReason.js';
import { createGameState } from '../src/domain/gameState.js';
import { findGatherSpots } from '../src/domain/gathering.js';
import { adoptAnimal } from '../src/domain/husbandry.js';
import { addItem, countItem } from '../src/domain/inventory.js';
import { ItemId } from '../src/domain/items.js';
import { capacityOf, weighSlots } from '../src/domain/load.js';
import { QuestId, acceptQuest, completeQuest } from '../src/domain/quests.js';
import { regionMapOf } from '../src/domain/regionMaps.js';
import { RegionId } from '../src/domain/regions.js';
import { makeChoice } from '../src/domain/story.js';
import { captureSaveData, restoreGameState } from '../src/saves/saveData.js';
import { findSaveIssues } from '../src/saves/saveSchema.js';
import {
  OPERATIONS,
  createChooser,
  createRandom,
  createWealthyState,
} from './support/randomPlay.js';

const SEEDS = [1, 7, 42, 2026, 314, 500];
const STEPS = 2000;
const HOSTILE_IDS = ['__proto__', 'constructor', 'toString', 'x', '', null, undefined, {}];

const play = (seed, visit) => {
  const chooser = createChooser(createRandom(seed));
  let state = seed % 2 ? createGameState() : createWealthyState();
  for (let step = 0; step < STEPS; step += 1) {
    const name = chooser.any(Object.keys(OPERATIONS));
    const snapshot = structuredClone(captureSaveData(state));
    const result = OPERATIONS[name](state, chooser);
    assert.deepEqual(captureSaveData(state), snapshot, `${name} alterou o estado original`);
    visit(name, state, result);
    if (result.ok) state = result.state;
  }
  return state;
};

test('milhares de ações legítimas seguidas sempre deixam uma partida que pode ser salva', () => {
  const succeeded = new Set();
  SEEDS.forEach((seed) => {
    const final = play(seed, (name, _state, result) => {
      if (!result.ok) return;
      succeeded.add(name);
      const issues = findSaveIssues(captureSaveData(result.state));
      assert.deepEqual(issues, [], `${name} com a semente ${seed}`);
    });
    const data = JSON.parse(JSON.stringify(captureSaveData(final)));
    assert.deepEqual(captureSaveData(restoreGameState(data)), captureSaveData(final));
  });
  assert.deepEqual(Object.keys(OPERATIONS).filter((name) => !succeeded.has(name)), []);
});

test('nenhuma ação deixa saldo negativo nem carrega a mochila além do limite', () => {
  SEEDS.forEach((seed) =>
    play(seed, (name, state, result) => {
      if (!result.ok) return;
      const { inventory, economy } = result.state;
      assert.ok(economy.balance >= 0, name);
      const limit = Math.max(capacityOf(result.state), weighSlots(state.inventory));
      assert.ok(weighSlots(inventory) <= limit, name);
    }),
  );
});

test('identificadores estranhos são recusados sem erro e sem mudar nada', () => {
  const state = createWealthyState();
  const attempts = [buyItem, sellItem, craft, acceptQuest, completeQuest, adoptAnimal];
  HOSTILE_IDS.forEach((id) => {
    attempts.forEach((attempt) => assert.equal(attempt(state, id).ok, false, `${attempt.name} ${id}`));
    assert.equal(build(state, { map: regionMapOf(RegionId.FARM), kind: id }).ok, false);
    assert.equal(gather(state, { spotId: id }).ok, false);
    assert.equal(makeChoice(state, id, id), state);
    assert.equal(makeChoice(state, 'bottle-reply', id), state);
  });
});

test('a coleta paga o que está no catálogo, não o que o pedido diz', () => {
  const [spot] = findGatherSpots(RegionId.BEACH, regionMapOf(RegionId.BEACH));
  const forged = { ...spot, itemId: ItemId.MOON_RAY, respawnMs: 0, quantity: 50 };
  const { state } = gather(createGameState(), forged);
  assert.equal(countItem(state.inventory, ItemId.MOON_RAY), 0);
  assert.equal(countItem(state.inventory, spot.itemId), 1);
  assert.equal(state.exploration.gathered[spot.spotId], spot.respawnMs);
});

test('entregar a mesma missão duas vezes paga uma vez só', () => {
  const accepted = acceptQuest(createGameState(), QuestId.SOUP).state;
  const { inventory } = addItem(accepted.inventory, ItemId.RADISH, 9);
  const first = completeQuest({ ...accepted, inventory }, QuestId.SOUP);
  const second = completeQuest(first.state, QuestId.SOUP);
  assert.equal(second.reason, FailureReason.QUEST_NOT_ACTIVE);
  assert.equal(acceptQuest(first.state, QuestId.SOUP).reason, FailureReason.QUEST_NOT_AVAILABLE);
  assert.equal(countItem(first.state.inventory, ItemId.RADISH), 6);
});

test('cliques repetidos na compra param quando o dinheiro acaba', () => {
  let state = createGameState();
  let bought = 0;
  for (let click = 0; click < 20; click += 1) {
    const result = buyItem(state, ItemId.RADISH_SEEDS);
    if (!result.ok) continue;
    state = result.state;
    bought += 1;
  }
  assert.equal(bought, 5);
  assert.equal(state.economy.balance, 0);
  assert.equal(countItem(state.inventory, ItemId.RADISH_SEEDS), 5);
});

test('a carteira nunca passa do maior número que dá para gravar', () => {
  const economy = { balance: Number.MAX_SAFE_INTEGER };
  assert.equal(earnCoins(economy, 60).balance, Number.MAX_SAFE_INTEGER);
});
