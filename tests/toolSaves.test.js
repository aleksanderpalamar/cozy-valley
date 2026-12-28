import assert from 'node:assert/strict';
import { test } from 'node:test';
import { createTool, maxDurabilityOf } from '../src/domain/durability.js';
import { createGameState } from '../src/domain/gameState.js';
import { countItem } from '../src/domain/inventory.js';
import { ItemId } from '../src/domain/items.js';
import { wearTool } from '../src/domain/toolUse.js';
import { createSaveCodec } from '../src/saves/saveCodec.js';
import { captureSaveData, restoreGameState } from '../src/saves/saveData.js';
import { isValidSaveData } from '../src/saves/saveSchema.js';
import { createSaveVault } from '../src/saves/saveVault.js';
import { shedAt } from './support/homesteadScenario.js';
import { createAdvancedState, createMemoryDatabase } from './support/saveFixtures.js';
import { withOldCharacter } from './support/oldCharacter.js';

const copy = (value) => JSON.parse(JSON.stringify(value));
const strip = (slot) => slot && Object.fromEntries(Object.entries(slot).filter(([key]) => !['toolId', 'durability', 'water'].includes(key)));

const openOld = ({ inventory, homeChest, storage = null }) => {
  const { lastToolId, ...data } = captureSaveData(createAdvancedState());
  const buildings = storage ? [{ ...shedAt(22, 26), storage: storage.map(strip) }] : [];
  const old = {
    ...data,
    inventory: (inventory ?? data.inventory).map(strip),
    homeChest: (homeChest ?? data.homeChest).map(strip),
    homestead: { buildings, animals: [], lastId: buildings.length },
  };
  const codec = createSaveCodec({ version: 15, migrations: {}, findIssues: () => [] });
  const opened = createSaveCodec().open(copy(codec.seal({ data: withOldCharacter(old, 15), revision: 2, savedAt: 5 })));
  assert.equal(opened.ok, true);
  return { old, state: restoreGameState(opened.save.data) };
};
const listSlots = ({ inventory, homeChest, homestead }) => [
  ...inventory,
  ...homeChest,
  ...homestead.buildings.flatMap(({ storage }) => storage),
];
const listTools = (state) => listSlots(state).filter((slot) => slot?.toolId);

test('um save da versão 15 abre com as ferramentas inteiras, no mesmo lugar, e o resto igual', () => {
  const { old, state } = openOld({});
  assert.deepEqual(state.inventory.map(strip), old.inventory);
  listTools(state).forEach((tool) => assert.equal(tool.durability, maxDurabilityOf(tool.itemId)));
  const { inventory, lastToolId, ...rest } = captureSaveData(state);
  const { inventory: _, ...expected } = old;
  assert.deepEqual(copy(rest), copy(expected));
});

test('ferramentas empilhadas em saves antigos viram ferramentas separadas, sem perder nenhuma', () => {
  const pile = (itemId, quantity) => ({ itemId, quantity });
  const full = (length) => Array(length).fill(pile(ItemId.WOOD, 1));
  const roomy = openOld({ inventory: [pile(ItemId.AXE, 3), ...full(21), null, null] }).state;
  assert.equal(countItem(roomy.inventory, ItemId.AXE), 3);
  assert.equal(roomy.inventory[0].itemId, ItemId.AXE);

  const crowded = openOld({
    inventory: [pile(ItemId.AXE, 4), ...full(23)],
    homeChest: full(20),
    storage: [pile(ItemId.PICKAXE, 2), ...full(22), null],
  }).state;
  const tools = listTools(crowded);
  assert.equal(tools.filter(({ itemId }) => itemId === ItemId.AXE).length, 1);
  assert.equal(crowded.economy.balance, 145 + 3 * 90, 'o que não cabe em lugar nenhum volta em moedas');
  assert.equal(tools.filter(({ itemId }) => itemId === ItemId.PICKAXE).length, 2);
  assert.equal(new Set(tools.map(({ toolId }) => toolId)).size, 3);
  assert.equal(listSlots(crowded).filter((slot) => slot?.itemId === ItemId.WOOD).length, 23 + 20 + 22);
  assert.equal(isValidSaveData(copy(captureSaveData(crowded))), true);
});

test('desgaste e identidade voltam iguais, e a ferramenta quebrada não volta', () => {
  const state = createGameState();
  const worn = wearTool(wearTool(state, 0).state, 1).state;
  const restored = restoreGameState(copy(captureSaveData(worn)));
  assert.deepEqual(restored.inventory, worn.inventory);
  assert.equal(restored.lastToolId, worn.lastToolId);

  const last = { ...state, inventory: state.inventory.with(0, { ...state.inventory[0], durability: 1 }) };
  const broken = restoreGameState(copy(captureSaveData(wearTool(last, 0).state)));
  assert.equal(countItem(broken.inventory, ItemId.HOE), 0);
  assert.equal(broken.inventory[0], null);
});

test('estados impossíveis são recusados', () => {
  const state = createGameState();
  const data = copy(captureSaveData(state));
  assert.equal(isValidSaveData(data), true);
  const [hoe, can] = data.inventory;
  const max = maxDurabilityOf(ItemId.HOE);
  [
    ...[0, -1, 1.5, max + 1, '3', null, undefined].map((durability) => ({ ...hoe, durability })),
    ...['x', 't0', 't', 5, undefined, 't99', can.toolId].map((toolId) => ({ ...hoe, toolId })),
    { ...hoe, quantity: 2 },
    { itemId: ItemId.WOOD, quantity: 1, durability: 3 },
    { itemId: ItemId.WOOD, quantity: 1, toolId: 't1' },
  ].forEach((slot) =>
    assert.equal(isValidSaveData({ ...data, inventory: data.inventory.with(0, slot) }), false, JSON.stringify(slot)),
  );
  const homeChest = data.homeChest.with(0, hoe);
  assert.equal(isValidSaveData({ ...data, homeChest }), false, 'a mesma ferramenta em dois lugares');
  assert.equal(isValidSaveData({ ...data, homeChest: [] }), false);
  assert.equal(isValidSaveData({ ...data, lastToolId: -1 }), false);
});

test('cada partida gasta as próprias ferramentas', async () => {
  const database = createMemoryDatabase();
  const fresh = createGameState();
  const states = [fresh, wearTool(fresh, 0).state, wearTool(wearTool(fresh, 0).state, 0).state];
  const vaultOf = (slot) => createSaveVault({ storage: database.slot(slot), codec: createSaveCodec() });
  for (const [index, state] of states.entries()) {
    const vault = vaultOf(index);
    await vault.load();
    await vault.save(captureSaveData(state));
  }
  const loaded = await Promise.all(states.map((_, index) => vaultOf(index).load()));
  const max = createTool(ItemId.HOE).durability;
  assert.deepEqual(loaded.map(({ save }) => save.data.inventory[0].durability), [max, max - 1, max - 2]);
});
