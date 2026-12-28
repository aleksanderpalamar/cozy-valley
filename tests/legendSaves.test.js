import assert from 'node:assert/strict';
import { test } from 'node:test';
import { createGameState } from '../src/domain/gameState.js';
import { ClueId, EncounterId } from '../src/domain/legends/legendIds.js';
import { hearAccount, resolveEncounter, seeClue } from '../src/domain/legends/folklore.js';
import { SignKind, findSigns } from '../src/domain/legends/signs.js';
import { QuestId, QuestStatus } from '../src/domain/questIds.js';
import { RegionId } from '../src/domain/regionIds.js';
import { restUntil } from '../src/domain/rest.js';
import { createSaveCodec } from '../src/saves/saveCodec.js';
import { captureSaveData, restoreGameState } from '../src/saves/saveData.js';
import { SAVE_VERSION } from '../src/saves/saveMigrations.js';
import { findSaveIssues, isValidSaveData } from '../src/saves/saveSchema.js';
import { createSaveVault } from '../src/saves/saveVault.js';
import { createAdvancedState, createMemoryDatabase } from './support/saveFixtures.js';
import { withOldCharacter } from './support/oldCharacter.js';

const copy = (value) => JSON.parse(JSON.stringify(value));
const wanderer = (answerId = 'whistle') => {
  const state = hearAccount(seeClue(createAdvancedState(), ClueId.FIRST_PAGE), 'tico-saci');
  return resolveEncounter(state, EncounterId.WHIRLWIND, answerId);
};

test('uma partida da versão 19 ganha o caderno vazio e mantém todo o resto', () => {
  const { folklore: _, ...old } = captureSaveData(createAdvancedState());
  const codec = createSaveCodec({ version: 19, migrations: {}, findIssues: () => [] });
  const { ok, save } = createSaveCodec().open(copy(codec.seal({ data: withOldCharacter(old, 19), revision: 4, savedAt: 7 })));
  assert.equal(ok, true);
  assert.equal(save.version, SAVE_VERSION);
  const { folklore, ...kept } = save.data;
  assert.deepEqual(kept, copy(old));
  assert.deepEqual(folklore, { accounts: [], clues: [], encounters: {} });
});

test('relatos, pistas e encontros voltam iguais e não acontecem de novo', () => {
  const state = wanderer();
  const data = copy(captureSaveData(state));
  assert.deepEqual(findSaveIssues(data), []);
  const restored = restoreGameState(data);
  assert.deepEqual(restored.folklore, state.folklore);
  const slept = restUntil(restored, { day: 4, minutes: 840 });
  assert.deepEqual(slept.folklore, state.folklore);
  const signs = findSigns(slept, RegionId.ROAD).filter(({ signId }) => signId === EncounterId.WHIRLWIND);
  assert.deepEqual(signs.map(({ signKind }) => signKind), [SignKind.TRACE]);
  assert.equal(resolveEncounter(slept, EncounterId.WHIRLWIND, 'catch'), slept);
});

test('registros de lendas adulterados são recusados', () => {
  const data = copy(captureSaveData(wanderer()));
  const { folklore } = data;
  const withResolution = (resolution) => ({ ...folklore, encounters: { [EncounterId.WHIRLWIND]: resolution } });
  [
    null,
    [],
    { ...folklore, accounts: ['tico-dragao'] },
    { ...folklore, accounts: ['constructor'] },
    { ...folklore, accounts: ['tico-saci', 'tico-saci'] },
    { ...folklore, clues: [...folklore.clues, 'x'] },
    { ...folklore, clues: 'first-page' },
    { ...folklore, clues: [ClueId.FIRST_PAGE] },
    { ...folklore, encounters: { dragao: { answerId: 'whistle', day: 1 } } },
    withResolution({ answerId: 'x', day: 3 }),
    withResolution({ answerId: 'whistle', day: 0 }),
    withResolution({ answerId: 'whistle', day: 99 }),
    withResolution('whistle'),
  ].forEach((changed, index) =>
    assert.equal(isValidSaveData({ ...data, folklore: changed }), false, `caso ${index}`),
  );
  const early = { ...data, folklore: createGameState().folklore, quests: { [QuestId.LOOSE_PAGES]: QuestStatus.COMPLETED } };
  assert.equal(isValidSaveData(early), false);
});

test('cada slot guarda os próprios causos', async () => {
  const database = createMemoryDatabase();
  const states = [createGameState(), wanderer('whistle'), wanderer('catch')];
  const vaults = states.map((_, slot) => createSaveVault({ storage: database.slot(slot), codec: createSaveCodec() }));
  await Promise.all(vaults.map((vault, slot) => vault.save(captureSaveData(states[slot]))));
  const loaded = await Promise.all(vaults.map((vault) => vault.load()));
  loaded.forEach(({ save }, slot) =>
    assert.deepEqual(restoreGameState(save.data).folklore, states[slot].folklore),
  );
});
