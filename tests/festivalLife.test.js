import assert from 'node:assert/strict';
import { test } from 'node:test';
import { resolveConversation } from '../src/domain/conversation.js';
import {
  HELPER_SEEDS,
  SWAP_SIZE,
  helpWithSeeds,
  lendAHand,
  listShareable,
  plantInBed,
  shareFood,
  swapSeeds,
} from '../src/domain/festival/contributions.js';
import { DanceWay, inviteToDance, joinDance } from '../src/domain/festival/dance.js';
import {
  dropDraft,
  editionOf,
  finishWork,
  hasAttended,
  hasEverJoined,
  hasJoined,
  involvementIn,
  keepDraft,
  draftOf,
  listKeepsakes,
  recordActivity,
  visitFestival,
} from '../src/domain/festival/editions.js';
import { currentFestival } from '../src/domain/festival/festivalClock.js';
import { ActivityId, FestivalId, Involvement } from '../src/domain/festival/festivalIds.js';
import { FESTIVALS } from '../src/domain/festival/festivals.js';
import { takeKeepsake } from '../src/domain/festival/keepsakes.js';
import { TREATS, listTreats, tasteTreat } from '../src/domain/festival/treats.js';
import { addItem, countItem, createInventory } from '../src/domain/inventory.js';
import { ItemId } from '../src/domain/items.js';
import { DANCE_INVITATIONS } from '../src/domain/lore/festivals/danceInvitations.js';
import { bouquet } from '../src/domain/minigames/bouquet.js';
import { BouquetPlant } from '../src/domain/minigames/bouquet.js';
import { NpcId } from '../src/domain/npcs.js';
import { festivalDay } from './support/festivalScenario.js';

const { FIRST_FLOWERS, SUN_ARRIVAL, HARVEST, LIGHTS } = FestivalId;
const during = (festivalId, year = 1) => festivalDay(festivalId, { hour: 17, year });
const carrying = (state, itemId, quantity) => ({
  ...state,
  inventory: addItem(createInventory(24), itemId, quantity).inventory,
});
const vase = [0, 1, 2].reduce((play) => bouquet.place(play, BouquetPlant.ROSE), bouquet.start(0));

test('fora do horário nada é registrado, e faltar não muda o estado', () => {
  Object.keys(FESTIVALS).forEach((festivalId) => {
    const [activityId] = FESTIVALS[festivalId].activities;
    [festivalDay(festivalId, { hour: 9 }), festivalDay(festivalId, { hour: 21 })].forEach((state) => {
      assert.equal(visitFestival(state), state);
      assert.equal(recordActivity(state, activityId, Involvement.JOINED), state);
      assert.equal(takeKeepsake(state).ok, false);
      assert.equal(joinDance(state, DanceWay.CIRCLE), state);
    });
  });
});

test('visitar, olhar e participar ficam registrados por edição, sem repetir', () => {
  const visited = visitFestival(during(FIRST_FLOWERS));
  assert.equal(visitFestival(visited), visited);
  assert.equal(hasAttended(visited, FIRST_FLOWERS), true);
  assert.equal(hasAttended(visited, HARVEST), false);
  const watched = recordActivity(visited, ActivityId.BOUQUET, Involvement.WATCHED);
  assert.equal(involvementIn(watched, ActivityId.BOUQUET), Involvement.WATCHED);
  assert.equal(hasEverJoined(watched, ActivityId.BOUQUET), false);
  const joined = finishWork(watched, ActivityId.BOUQUET, vase);
  assert.equal(hasJoined(joined, ActivityId.BOUQUET), true);
  assert.equal(recordActivity(joined, ActivityId.BOUQUET, Involvement.WATCHED), joined);
  assert.equal(recordActivity(joined, ActivityId.MOSAIC, Involvement.JOINED), joined);
});

test('um jogo interrompido pode ser retomado na mesma edição, nunca em outra', () => {
  const drafted = keepDraft(during(FIRST_FLOWERS), ActivityId.BOUQUET, vase);
  assert.deepEqual(draftOf(drafted, ActivityId.BOUQUET), vase);
  const nextYear = { ...during(FIRST_FLOWERS, 2), festivals: drafted.festivals };
  assert.equal(draftOf(nextYear, ActivityId.BOUQUET), null);
  assert.equal(draftOf(dropDraft(drafted), ActivityId.BOUQUET), null);
  assert.equal(draftOf(finishWork(drafted, ActivityId.BOUQUET, vase), ActivityId.BOUQUET), null);
});

test('a lembrança vem uma vez por ano, e bolsa cheia não faz perder o presente', () => {
  const state = carrying(during(FIRST_FLOWERS), ItemId.WOOD, 1);
  const { itemId, quantity } = FESTIVALS[FIRST_FLOWERS].gift;
  const taken = takeKeepsake(state);
  assert.equal(countItem(taken.state.inventory, itemId), quantity);
  assert.equal(takeKeepsake(taken.state).ok, false);
  assert.deepEqual(listKeepsakes(taken.state), [FIRST_FLOWERS]);

  const full = { ...state, inventory: Array(24).fill({ itemId: ItemId.WOOD, quantity: 99 }) };
  assert.equal(takeKeepsake(full).ok, false);
  assert.deepEqual(listKeepsakes(full), []);

  const again = takeKeepsake({ ...taken.state, clock: during(FIRST_FLOWERS, 2).clock });
  assert.equal(again.ok, true);
  assert.deepEqual(listKeepsakes(again.state), [FIRST_FLOWERS]);
});

test('a troca de sementes conserva quantidades e acontece uma vez', () => {
  const state = carrying(during(FIRST_FLOWERS), ItemId.TURNIP_SEEDS, 5);
  const { state: swapped } = swapSeeds(state, ItemId.TURNIP_SEEDS, ItemId.TOMATO_SEEDS);
  assert.equal(countItem(swapped.inventory, ItemId.TURNIP_SEEDS), 5 - SWAP_SIZE);
  assert.equal(countItem(swapped.inventory, ItemId.TOMATO_SEEDS), SWAP_SIZE);
  assert.equal(swapSeeds(swapped, ItemId.TOMATO_SEEDS, ItemId.KALE_SEEDS).ok, false);
  assert.equal(helpWithSeeds(swapped, ItemId.KALE_SEEDS).ok, false);
  assert.equal(swapSeeds(state, ItemId.TURNIP_SEEDS, ItemId.TURNIP_SEEDS).ok, false);
  assert.equal(swapSeeds(state, ItemId.WOOD, ItemId.KALE_SEEDS).ok, false);
  assert.equal(swapSeeds(carrying(state, ItemId.TURNIP_SEEDS, 2), ItemId.TURNIP_SEEDS, ItemId.KALE_SEEDS).ok, false);
  const helper = helpWithSeeds(carrying(state, ItemId.WOOD, 1), ItemId.KALE_SEEDS);
  assert.equal(countItem(helper.state.inventory, ItemId.KALE_SEEDS), HELPER_SEEDS);
});

test('plantar e repartir gastam um item só; ajudar sem recursos vale igual', () => {
  const planted = plantInBed(carrying(during(FIRST_FLOWERS), ItemId.KALE_SEEDS, 2), ItemId.KALE_SEEDS);
  assert.equal(countItem(planted.state.inventory, ItemId.KALE_SEEDS), 1);
  assert.equal(plantInBed(planted.state, ItemId.KALE_SEEDS).ok, false);

  const farmer = carrying(during(HARVEST), ItemId.PUMPKIN, 2);
  assert.deepEqual(listShareable(farmer), [ItemId.PUMPKIN]);
  const shared = shareFood(farmer, ItemId.PUMPKIN);
  assert.equal(countItem(shared.state.inventory, ItemId.PUMPKIN), 1);
  assert.equal(shareFood(farmer, ItemId.WOOD).ok, false);
  const helper = lendAHand(during(HARVEST), ActivityId.SHARED_TABLE);
  assert.deepEqual(editionOf(helper.state, currentFestival(helper.state)).done, editionOf(shared.state, currentFestival(shared.state)).done);
  assert.deepEqual(helper.state.bonds, shared.state.bonds);
});

test('comer na festa alimenta uma vez e não mexe na bolsa', () => {
  [[SUN_ARRIVAL, ActivityId.REFRESHMENTS], [LIGHTS, ActivityId.CAULDRON]].forEach(([festivalId, activityId]) => {
    const state = { ...during(festivalId), needs: { satiety: 40, hydration: 40 }, stamina: 40 };
    const treats = listTreats(activityId);
    assert.equal(treats.length, 3);
    treats.forEach((treatId) => {
      const { ok, gains, state: fed } = tasteTreat(state, treatId);
      assert.equal(ok, true);
      assert.deepEqual(gains, TREATS[treatId].nourishment);
      assert.equal(fed.inventory, state.inventory);
      assert.equal(tasteTreat(fed, treats[0]).ok, false);
    });
  });
  assert.equal(tasteTreat(during(LIGHTS), 'watermelon').ok, false);
});

test('na dança dá para entrar, convidar, ouvir um não gentil ou só olhar, sem mexer em laço nenhum', () => {
  const state = during(LIGHTS);
  assert.deepEqual(Object.keys(DANCE_INVITATIONS).sort(), Object.values(NpcId).sort());
  const answers = Object.values(NpcId).map((npcId) => inviteToDance(state, npcId));
  assert.ok(answers.some(({ isWilling }) => isWilling));
  assert.ok(answers.some(({ isWilling }) => !isWilling));
  answers.forEach(({ text }) => assert.ok(text.length > 20));
  const watched = joinDance(state, DanceWay.WATCH);
  assert.equal(involvementIn(watched, ActivityId.DANCE), Involvement.WATCHED);
  const paired = joinDance(watched, DanceWay.PAIR, NpcId.TICO);
  assert.equal(editionOf(paired, currentFestival(paired)).partner, NpcId.TICO);
  assert.equal(joinDance(paired, DanceWay.WATCH), paired);
  [watched, paired].forEach((next) => {
    assert.equal(next.bonds, state.bonds);
    assert.equal(next.quests, state.quests);
  });
  const { protagonist: _person, ...rest } = state;
  assert.doesNotThrow(() => inviteToDance(rest, NpcId.BENTO));
});

test('durante a festa, quem mora no vale fala dela, e não repete a mesma frase', () => {
  const met = { ...during(LIGHTS), metNpcs: Object.values(NpcId) };
  const said = [15, 16, 17, 18].map((hour) =>
    resolveConversation({ ...met, clock: { ...met.clock, minutes: hour * 60 } }, NpcId.JASMIM).text,
  );
  assert.ok(new Set(said).size >= 2);
  const { options } = resolveConversation(met, NpcId.JASMIM);
  assert.ok(options.some(({ label }) => label === 'E a festa?'));
});
