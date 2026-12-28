import assert from 'node:assert/strict';
import { test } from 'node:test';
import { createGameState } from '../src/domain/gameState.js';
import { ItemId } from '../src/domain/items.js';
import { LoadStatus } from '../src/saves/loadResult.js';
import { createSaveCodec } from '../src/saves/saveCodec.js';
import { captureSaveData, restoreGameState } from '../src/saves/saveData.js';
import { isValidSaveData } from '../src/saves/saveSchema.js';
import { createSaveVault } from '../src/saves/saveVault.js';
import { createAdvancedState, createMemoryDatabase } from './support/saveFixtures.js';
import { landOf, passDays, useItem, weedAt } from './support/wildScenario.js';
import { withOldCharacter } from './support/oldCharacter.js';

const FIELD = { column: 16, row: 12 };
const reload = (state) => restoreGameState(JSON.parse(JSON.stringify(captureSaveData(state))));
const tilled = () => useItem(createGameState(), ItemId.HOE, FIELD).state;

const versionFourteen = (changes = {}) => {
  const { wilds, ...data } = captureSaveData({ ...createAdvancedState(), ...changes });
  const codec = createSaveCodec({ version: 14, migrations: {}, findIssues: () => [] });
  return JSON.parse(JSON.stringify(codec.seal({ data: withOldCharacter(data, 14), revision: 3, savedAt: 9 })));
};

test('salvar e recarregar a cada dia não muda nem duplica nada', () => {
  let direct = tilled();
  let reloaded = tilled();
  for (let day = 0; day < 14; day += 1) {
    direct = passDays(direct, 1);
    reloaded = reload(reload(passDays(reloaded, 1)));
    assert.deepEqual(landOf(reloaded).props, landOf(direct).props);
  }
  assert.deepEqual(reloaded, direct);
  assert.notEqual(weedAt(reloaded, FIELD), null);
});

test('o mato não cresce com o jogo fechado', () => {
  const state = passDays(tilled(), 4);
  const later = restoreGameState(captureSaveData(state));
  assert.deepEqual(later.wilds, state.wilds);
  assert.deepEqual(later.clock, state.clock);
});

test('um save da versão 14 abre com horta, plantas, cercas e bolsa iguais, e a folga começa agora', () => {
  const land = { cleared: { 'farm:18,13': null, 'farm:21,6': null, 'road:58,4': 5_000 } };
  const before = { ...createAdvancedState(), land };
  const opened = createSaveCodec().open(versionFourteen({ land }));
  assert.equal(opened.ok, true);
  const state = restoreGameState(opened.save.data);
  const { wilds, ...rest } = state;
  const { wilds: _, ...expected } = before;
  assert.deepEqual(rest.plots, expected.plots);
  assert.deepEqual(rest.inventory, expected.inventory);
  assert.deepEqual(rest.homestead, expected.homestead);
  assert.deepEqual(rest.land, expected.land);
  assert.deepEqual(rest, { ...expected });
  assert.deepEqual(Object.keys(wilds.tended).sort(), ['18,13', '21,6', '28,10', '29,10']);
  const soon = passDays(state, 2.9);
  assert.equal(landOf(soon).props.some(({ type }) => type.startsWith('weed-')), false);
  assert.notEqual(weedAt(passDays(state, 9), { column: 18, row: 13 }), null);
});

test('registros de terreno inválidos são recusados', () => {
  const data = captureSaveData(passDays(tilled(), 4));
  assert.equal(isValidSaveData(data), true);
  const record = data.wilds.tended['16,12'];
  [
    null,
    { growthMs: -1, tended: {} },
    { growthMs: 5, tended: null },
    { ...data.wilds, tended: { x: record } },
    { ...data.wilds, tended: { '16,12': { ...record, day: 0 } } },
    { ...data.wilds, tended: { '16,12': { ...record, minutes: 1440 } } },
    { ...data.wilds, tended: { '16,12': { ...record, day: 99 } } },
    { ...data.wilds, tended: { '16,12': { ...record, growthMs: data.wilds.growthMs + 1 } } },
  ].forEach((wilds) => assert.equal(isValidSaveData({ ...data, wilds }), false, JSON.stringify(wilds)));
});

test('cada partida guarda a própria terra', async () => {
  const database = createMemoryDatabase();
  const states = [tilled(), passDays(tilled(), 6), createGameState()];
  const vaultOf = (slot) => createSaveVault({ storage: database.slot(slot), codec: createSaveCodec() });
  for (const [index, state] of states.entries()) {
    const vault = vaultOf(`slot-${index}`);
    await vault.load();
    await vault.save(captureSaveData(state));
  }
  for (const [index, state] of states.entries()) {
    const loaded = await vaultOf(`slot-${index}`).load();
    assert.equal(loaded.status, LoadStatus.LOADED);
    assert.deepEqual(restoreGameState(loaded.save.data).wilds, state.wilds);
  }
});
