import assert from 'node:assert/strict';
import { test } from 'node:test';
import { LoadStatus } from '../src/saves/loadResult.js';
import { SaveProblem, createSaveCodec } from '../src/saves/saveCodec.js';
import { captureSaveData, restoreGameState } from '../src/saves/saveData.js';
import { SAVE_MIGRATIONS, SAVE_VERSION } from '../src/saves/saveMigrations.js';
import { createSaveVault } from '../src/saves/saveVault.js';
import { createAdvancedState, createMemoryStorage } from './support/saveFixtures.js';

const isValid = ({ purse }) => Number.isInteger(purse?.coins) && typeof purse.owner === 'string';
const migrations = {
  1: ({ coins }) => ({ purse: { coins } }),
  2: ({ purse }) => ({ purse: { ...purse, owner: 'raposinha' } }),
};
const oldCodec = createSaveCodec({ version: 1, migrations: {}, isValid: () => true });
const newCodec = createSaveCodec({ version: 3, migrations, isValid });
const oldSave = oldCodec.seal({ data: { coins: 42 }, revision: 5, savedAt: 10 });

test('há uma migração para cada versão anterior à atual', () => {
  const expected = Array.from({ length: SAVE_VERSION - 1 }, (_, index) => String(index + 1));
  assert.deepEqual(Object.keys(SAVE_MIGRATIONS), expected);
});

test('aplica as migrações em sequência e preserva os dados', () => {
  const opened = newCodec.open(oldSave);
  assert.deepEqual(opened.save, {
    version: 3,
    revision: 5,
    savedAt: 10,
    data: { purse: { coins: 42, owner: 'raposinha' } },
  });
});

test('confere a integridade antes de migrar', () => {
  const tampered = { ...oldSave, data: { coins: 43 } };
  assert.equal(newCodec.open(tampered).problem, SaveProblem.CORRUPTED);
});

test('migração ausente ou com defeito protege o save em vez de condená-lo', () => {
  const missing = createSaveCodec({ version: 3, migrations: { 1: migrations[1] }, isValid });
  const broken = createSaveCodec({
    version: 2,
    migrations: { 1: ({ purse }) => purse.coins },
    isValid,
  });
  assert.equal(missing.open(oldSave).problem, SaveProblem.UNSUPPORTED);
  assert.equal(broken.open(oldSave).problem, SaveProblem.UNSUPPORTED);
});

test('ao gravar depois de migrar, o save original fica guardado como cópia anterior', async () => {
  const storage = createMemoryStorage({ current: oldSave });
  const vault = createSaveVault({ storage, codec: newCodec });
  const loaded = await vault.load();
  assert.equal(loaded.status, LoadStatus.LOADED);
  await vault.save(loaded.save.data);

  assert.equal(storage.slots.current.version, 3);
  assert.deepEqual(storage.slots.previous, oldSave);
});

const versionTwoData = () => {
  const { land, homestead, ...data } = captureSaveData(createAdvancedState());
  return { ...data, inventory: data.inventory.slice(0, 12) };
};

const versionOneData = () => {
  const { exploration, ...data } = versionTwoData();
  return { ...data, inventory: data.inventory.slice(0, 9) };
};

for (const [version, createData] of [
  [1, versionOneData],
  [2, versionTwoData],
]) {
  test(`um save da versão ${version} abre com a mochila maior e os sistemas novos em branco`, () => {
    const oldCodec = createSaveCodec({ version, migrations: {}, isValid: () => true });
    const raw = oldCodec.seal({ data: createData(), revision: 9, savedAt: 20 });
    const opened = createSaveCodec().open(JSON.parse(JSON.stringify(raw)));

    assert.equal(opened.ok, true);
    assert.equal(opened.save.revision, 9);
    assert.deepEqual(restoreGameState(opened.save.data), createAdvancedState());
  });
}
