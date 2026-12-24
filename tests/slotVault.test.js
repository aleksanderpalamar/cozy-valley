import assert from 'node:assert/strict';
import { test } from 'node:test';
import { LoadStatus } from '../src/saves/loadResult.js';
import { SaveOutcome, createSaveVault } from '../src/saves/saveVault.js';
import { createMemoryStorage } from './support/saveFixtures.js';
import { codec, createVault, dataWith, sealed } from './support/vaultScenario.js';

test('espiar um slot não autoriza gravar por cima do que outra aba salvou', async () => {
  const storage = createMemoryStorage({ current: sealed(10, 1) });
  const playing = createSaveVault({ storage, codec });
  const other = createSaveVault({ storage, codec });
  await playing.load();
  await other.load();
  await other.save(dataWith(50));

  assert.equal((await playing.peek()).save.data.balance, 50);
  assert.equal(await playing.save(dataWith(5)), SaveOutcome.CONFLICT);
});

test('ocupar só funciona se o slot continuar vazio', async () => {
  const { storage, vault } = createVault();
  assert.equal(await vault.fill(dataWith(1)), SaveOutcome.SAVED);
  assert.equal(await vault.fill(dataWith(2)), SaveOutcome.CONFLICT);
  assert.equal(storage.slots.current.data.balance, 1);
});

test('um slot excluído fica vazio e pode ser ocupado de novo', async () => {
  const { storage, vault } = createVault({ current: sealed(10, 2), previous: sealed(9, 1) });
  assert.equal(await vault.erase(), SaveOutcome.SAVED);
  assert.equal((await vault.peek()).status, LoadStatus.EMPTY);
  assert.equal(JSON.stringify(storage.slots).includes('balance'), false);
  assert.equal(await vault.fill(dataWith(3)), SaveOutcome.SAVED);
  assert.equal((await vault.load()).save.data.balance, 3);
  assert.equal(storage.slots.previous, null);
});

test('gravação ou despedida atrasada não recria um save excluído', async () => {
  for (const records of [{}, { current: sealed(10, 1) }]) {
    const storage = createMemoryStorage(records);
    const late = createSaveVault({ storage, codec });
    await late.load();
    await createSaveVault({ storage, codec }).erase();

    assert.equal(await late.save(dataWith(11)), SaveOutcome.CONFLICT);
    await late.stash(dataWith(12));
    assert.equal((await createSaveVault({ storage, codec }).load()).status, LoadStatus.EMPTY);
  }
});

test('falha ao excluir é informada e preserva o save', async () => {
  const { storage, vault } = createVault({ current: sealed(10, 1) });
  storage.failure = new Error('disco');
  assert.equal(await vault.erase(), SaveOutcome.FAILED);
  assert.equal(storage.slots.current.data.balance, 10);
});
