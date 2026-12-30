import assert from 'node:assert/strict';
import { test } from 'node:test';
import { createAutosave } from '../src/saves/autosave.js';
import { SaveOutcome } from '../src/saves/saveVault.js';
import { createVault, dataWith } from './support/vaultScenario.js';
import { createSlotScenario } from './support/slotScenario.js';

const play = async (t) => {
  const scenario = await createSlotScenario(t);
  const vault = scenario.shelf.vaultOf('slot-1');
  await vault.load();
  scenario.autosave.start(vault);
  return { ...scenario, vault };
};

test('o que estava pendente é gravado e conferido antes de atualizar', async (t) => {
  const { autosave, earn, balanceOf } = await play(t);
  earn(10);
  earn(77);
  assert.equal(await autosave.confirm(), true);
  assert.equal(balanceOf('slot-1'), 77);
  assert.equal(await autosave.confirm(), true);
});

test('gravação que falha não é confirmada, e a nova tentativa funciona', async (t) => {
  const { autosave, vault, earn } = await play(t);
  const { save } = vault;
  vault.save = async () => SaveOutcome.FAILED;
  earn(5);
  assert.equal(await autosave.confirm(), false);
  vault.save = save;
  assert.equal(await autosave.confirm(), true);
});

test('se o que foi lido é diferente do que foi gravado, não confirma e grava de novo depois', async (t) => {
  const { autosave, vault, earn } = await play(t);
  let writes = 0;
  const { save, confirm } = vault;
  vault.save = (data) => ((writes += 1), save(data));
  vault.confirm = async () => false;
  earn(5);
  assert.equal(await autosave.confirm(), false);
  const before = writes;
  vault.confirm = confirm;
  assert.equal(await autosave.confirm(), true);
  assert.equal(writes, before + 1);
});

test('partida fora dos slots ou tomada por outra aba não é confirmada', async (t) => {
  assert.equal(await createAutosave({ store: { subscribe() {} } }).confirm(), false);
  const { autosave, vault, earn } = await play(t);
  vault.save = async () => SaveOutcome.CONFLICT;
  earn(5);
  assert.equal(await autosave.confirm(), false);
});

test('a conferência lê o banco: outro conteúdo, dano e erro de leitura reprovam', async () => {
  const { vault, storage } = createVault();
  await vault.load();
  await vault.save(dataWith(3));
  assert.equal(await vault.confirm(dataWith(3)), true);
  assert.equal(await vault.confirm(dataWith(4)), false);
  storage.slots.current.checksum = 'quebrado';
  assert.equal(await vault.confirm(dataWith(3)), false);
  storage.read = async () => {
    throw new Error('sem acesso');
  };
  assert.equal(await vault.confirm(dataWith(3)), false);
});
