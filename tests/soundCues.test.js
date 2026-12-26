import assert from 'node:assert/strict';
import { test } from 'node:test';
import { maxDurabilityOf, createTool } from '../src/domain/durability.js';
import { createGameState } from '../src/domain/gameState.js';
import { ItemId } from '../src/domain/items.js';
import { SoundCue } from '../src/domain/soundscape/soundCues.js';
import { listPassageCues } from '../src/domain/soundscape/passages.js';
import { listWorkCues } from '../src/domain/soundscape/workCues.js';

const base = createGameState();
const withSlot = (index, slot, state = base) => ({ ...state, inventory: state.inventory.with(index, slot) });
const wear = (index, state = base) => {
  const slot = state.inventory[index];
  return withSlot(index, { ...slot, durability: slot.durability - 1 }, state);
};
const holding = (itemId, changes = {}) => withSlot(4, { ...createTool(itemId), toolId: 't9', ...changes });
const item = (itemId, quantity = 1) => ({ itemId, quantity });
const sown = (state, growthMs) => ({
  ...state,
  plots: new Map([['24,8', { moistureMs: 0, crop: { cropId: 'turnip', growthMs } }]]),
});
const NO_STORAGE = [];
const homestead = (building) => ({
  ...base,
  homestead: { ...base.homestead, buildings: [{ buildingId: 'b1', kind: 'coop', column: 30, row: 20, feed: 0, storage: NO_STORAGE, ...building }] },
});

test('cada ferramenta tem o seu som, inclusive o martelo', () => {
  assert.deepEqual(listWorkCues(wear(0), base), [SoundCue.TILL]);
  assert.deepEqual(listWorkCues(wear(1), base), [SoundCue.POUR]);
  [[ItemId.AXE, SoundCue.CHOP], [ItemId.PICKAXE, SoundCue.MINE], [ItemId.HAMMER, SoundCue.BUILD]].forEach(
    ([itemId, cue]) => assert.deepEqual(listWorkCues(wear(4, holding(itemId)), holding(itemId)), [cue]),
  );
});

test('a refeição servida soa pelos talheres, e não como gole ou mordida avulsa', () => {
  const waiting = { ...base, dining: { order: { itemId: ItemId.SOUP } } };
  const eaten = { ...base, needs: { satiety: 100, hydration: 100 } };
  const hungry = { ...waiting, needs: { satiety: 50, hydration: 50 } };
  assert.deepEqual(listWorkCues(eaten, hungry), []);
  const paid = { ...waiting, economy: { ...base.economy, balance: base.economy.balance - 22 } };
  assert.deepEqual(listWorkCues(paid, base), [SoundCue.COIN]);
});

test('uma ação que não mudou nada não soa como sucesso', () => {
  assert.deepEqual(listWorkCues({ ...base }, base), []);
  assert.deepEqual(listWorkCues({ ...base, stamina: base.stamina - 3 }, base), []);
});

test('encher o regador ou o cantil soa como recarga', () => {
  const emptied = withSlot(1, { ...base.inventory[1], water: 0 });
  assert.deepEqual(listWorkCues(base, emptied), [SoundCue.REFILL]);
  const canteen = withSlot(5, { ...item(ItemId.CANTEEN), water: 0 });
  assert.deepEqual(listWorkCues(withSlot(5, { ...item(ItemId.CANTEEN), water: 5 }), canteen), [SoundCue.REFILL]);
});

test('o desgaste avisa uma vez, ao ficar baixo, e a quebra tem som próprio', () => {
  const low = Math.floor(maxDurabilityOf(ItemId.HOE) * 0.15);
  const tired = withSlot(0, { ...base.inventory[0], durability: low + 1 });
  assert.deepEqual(listWorkCues(wear(0, tired), tired), [SoundCue.TILL, SoundCue.WEAR]);
  const worn = wear(0, tired);
  assert.deepEqual(listWorkCues(wear(0, worn), worn), [SoundCue.TILL]);
  const fragile = withSlot(0, { ...base.inventory[0], durability: 1 });
  assert.deepEqual(listWorkCues(withSlot(0, null, fragile), fragile), [SoundCue.TILL, SoundCue.BREAK]);
});

test('derrubar uma árvore soa como queda, mesmo se o machado quebrar', () => {
  const before = holding(ItemId.AXE, { durability: 1 });
  const felled = {
    ...withSlot(4, item(ItemId.WOOD, 4), before),
    land: { cleared: { 'farm:5,8': 1000 } },
  };
  assert.deepEqual(listWorkCues(felled, before), [
    SoundCue.CHOP,
    SoundCue.BREAK,
    SoundCue.FELL,
    SoundCue.PICKUP,
  ]);
});

test('plantar, colher, comer, beber, fabricar e guardar se distinguem', () => {
  const seeded = sown(withSlot(2, item(ItemId.TURNIP_SEEDS, 14)), 0);
  assert.deepEqual(listWorkCues(seeded, base), [SoundCue.PLANT]);
  const ripe = sown(base, 1e9);
  const reaped = { ...withSlot(5, item(ItemId.TURNIP)), plots: new Map() };
  assert.deepEqual(listWorkCues(reaped, ripe), [SoundCue.HARVEST]);
  const hungry = { ...withSlot(5, item(ItemId.BREAD)), needs: { satiety: 40, hydration: 40 } };
  assert.deepEqual(listWorkCues({ ...hungry, inventory: base.inventory, needs: { satiety: 70, hydration: 40 } }, hungry), [SoundCue.EAT]);
  assert.deepEqual(listWorkCues({ ...hungry, needs: { satiety: 40, hydration: 70 } }, hungry), [SoundCue.DRINK]);
  const wood = withSlot(5, item(ItemId.WOOD, 2));
  assert.deepEqual(listWorkCues(withSlot(5, item(ItemId.PLANK, 4)), wood), [SoundCue.CRAFT]);
  assert.deepEqual(listWorkCues({ ...base, homeChest: base.homeChest.with(0, item(ItemId.WOOD, 2)) }, wood), [SoundCue.STOW]);
});

test('achados, moedas e ração têm o seu som, e perder um item não', () => {
  const found = withSlot(5, item(ItemId.STONE));
  assert.deepEqual(listWorkCues(found, base), [SoundCue.PICKUP]);
  assert.deepEqual(listWorkCues(base, found), []);
  const paid = { ...found, economy: { ...base.economy, balance: base.economy.balance + 5 } };
  assert.deepEqual(listWorkCues(paid, base), [SoundCue.COIN]);
  const before = { ...homestead({ feed: 0 }), inventory: base.inventory.with(5, item(ItemId.FEED, 3)) };
  assert.deepEqual(listWorkCues(homestead({ feed: 3 }), before), [SoundCue.FEED]);
});

test('entregar uma encomenda não soa como fabricar', () => {
  const before = withSlot(5, item(ItemId.TURNIP, 3));
  const after = { ...withSlot(5, item(ItemId.BREAD)), quests: { any: {} } };
  assert.deepEqual(listWorkCues(after, before), [SoundCue.PICKUP]);
});

test('trocar itens de lugar, abrir outra partida e dormir não fazem barulho', () => {
  const swapped = withSlot(0, base.inventory[2], withSlot(2, base.inventory[0]));
  assert.deepEqual(listWorkCues(swapped, base), []);
  const other = { ...wear(0), protagonist: { ...base.protagonist } };
  assert.deepEqual(listWorkCues(other, base), []);
  const rested = { ...wear(0), clock: { ...base.clock, day: base.clock.day + 1 } };
  assert.deepEqual(listWorkCues(rested, base), []);
});

test('entrar e sair de casa tem porta; viajar pela estrada não', () => {
  const at = (regionId, column = 5, row = 5) => ({ ...base, location: { regionId, column, row, facing: 'down' } });
  assert.deepEqual(listPassageCues(at('home'), at('farm')), [SoundCue.DOOR]);
  assert.deepEqual(listPassageCues(at('farm'), at('home')), [SoundCue.DOOR]);
  assert.deepEqual(listPassageCues(at('road'), at('farm')), []);
  assert.deepEqual(listPassageCues(at('home'), base), []);
});

test('atravessar um portão range uma vez', () => {
  const at = (column) => ({
    ...homestead({ kind: 'gate', column: 10, row: 20 }),
    location: { regionId: 'farm', column, row: 19.2, facing: 'right' },
  });
  assert.deepEqual(listPassageCues(at(9.6), at(9.4)), [SoundCue.GATE]);
  assert.deepEqual(listPassageCues(at(9.9), at(9.6)), []);
});
