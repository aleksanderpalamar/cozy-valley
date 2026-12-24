import assert from 'node:assert/strict';
import { test } from 'node:test';
import { createGameState } from '../src/domain/gameState.js';
import { RegionId } from '../src/domain/regions.js';
import { SaveStatus } from '../src/saves/autosave.js';
import { LoadStatus } from '../src/saves/loadResult.js';
import { SlotId } from '../src/saves/slots.js';
import { createAdvancedState } from './support/saveFixtures.js';
import { createSlotScenario, dataWith } from './support/slotScenario.js';

const { FIRST, SECOND, THIRD } = SlotId;

test('partida nova começa do estado inicial e já ocupa só o seu slot', async (t) => {
  const { session, store, recordsOf, balanceOf, earn } = await createSlotScenario(t, {
    [FIRST]: 10,
  });
  const before = recordsOf(FIRST);
  earn(999);
  const trip = await session.startNew(SECOND, { isReplacing: false });

  assert.equal(trip.regionId, RegionId.FARM);
  assert.equal(trip.resumeAt, null);
  assert.deepEqual(store.state, createGameState());
  assert.equal(balanceOf(SECOND), 30);
  assert.deepEqual(recordsOf(FIRST), before);
  assert.equal(session.activeSlotId, SECOND);
});

test('continuar restaura a partida inteira do slot escolhido', async (t) => {
  const { session, store } = await createSlotScenario(t, { [FIRST]: 10, [THIRD]: 145 });
  const { status, trip } = await session.resume(THIRD);
  assert.equal(status, LoadStatus.LOADED);
  assert.deepEqual(store.state, createAdvancedState());
  assert.equal(trip.regionId, RegionId.VILLAGE);
  assert.deepEqual(trip.resumeAt, createAdvancedState().location);
});

test('continuar um slot com o save atual danificado recupera a cópia anterior', async (t) => {
  const { session, shelf, database, store } = await createSlotScenario(t, { [SECOND]: 20 });
  await shelf.vaultOf(SECOND).replace(dataWith(25));
  database.slot(SECOND).slots.current.checksum = 'quebrado';
  const { status, trip } = await session.resume(SECOND);
  assert.equal(status, LoadStatus.RECOVERED);
  assert.equal(trip.regionId, RegionId.VILLAGE);
  assert.equal(store.state.economy.balance, 20);
});

test('slot vazio não carrega nada', async (t) => {
  const { session, store } = await createSlotScenario(t);
  const { status, trip } = await session.resume(FIRST);
  assert.equal(status, LoadStatus.EMPTY);
  assert.equal(trip, null);
  assert.deepEqual(store.state, createGameState());
  assert.equal(session.activeSlotId, null);
});

test('depois de trocar de slot, o salvamento automático só mexe no novo', async (t) => {
  const { session, autosave, recordsOf, balanceOf, earn } = await createSlotScenario(t, {
    [FIRST]: 10,
    [THIRD]: 30,
  });
  await session.resume(FIRST);
  earn(11);
  await autosave.save();
  const first = recordsOf(FIRST);
  const third = recordsOf(THIRD);

  assert.equal(await session.saveTo(SECOND, { isReplacing: false }), true);
  earn(12);
  await autosave.save();
  assert.equal(balanceOf(SECOND), 12);
  assert.deepEqual(recordsOf(FIRST), first);
  assert.deepEqual(recordsOf(THIRD), third);
  assert.equal(session.activeSlotId, SECOND);
});

test('se a gravação no slot escolhido falhar, o slot ativo continua o mesmo', async (t) => {
  const { session, database, autosave, balanceOf, earn } = await createSlotScenario(t, {
    [FIRST]: 10,
  });
  await session.resume(FIRST);
  database.slot(SECOND).failure = new Error('cheio');
  assert.equal(await session.saveTo(SECOND, { isReplacing: false }), false);
  earn(15);
  await autosave.save();
  assert.equal(session.activeSlotId, FIRST);
  assert.equal(balanceOf(FIRST), 15);
});

test('excluir o slot ativo desliga o salvamento e nada o recria', async (t) => {
  const { session, shelf, autosave, earn } = await createSlotScenario(t, { [FIRST]: 10 });
  await session.resume(FIRST);
  earn(11);
  const pending = autosave.save();
  assert.equal(await session.erase(FIRST), true);
  await pending;
  earn(12);
  await autosave.save();
  await autosave.leave();

  assert.equal((await shelf.vaultOf(FIRST).peek()).status, LoadStatus.EMPTY);
  assert.equal(session.activeSlotId, null);
  assert.equal(autosave.status, SaveStatus.OFF);
});

test('excluir outro slot não interrompe a partida', async (t) => {
  const { session, autosave, balanceOf, earn } = await createSlotScenario(t, {
    [FIRST]: 10,
    [SECOND]: 20,
  });
  await session.resume(FIRST);
  await session.erase(SECOND);
  earn(13);
  await autosave.save();
  assert.equal(balanceOf(FIRST), 13);
  assert.equal(balanceOf(SECOND), null);
});

test('se a exclusão falhar, a partida segue salvando', async (t) => {
  const { session, database, autosave, balanceOf, earn } = await createSlotScenario(t, {
    [FIRST]: 10,
  });
  await session.resume(FIRST);
  database.slot(FIRST).failure = new Error('disco');
  assert.equal(await session.erase(FIRST), false);
  database.slot(FIRST).failure = null;
  earn(14);
  await autosave.save();
  assert.equal(balanceOf(FIRST), 14);
});

test('importar para o slot ativo não é desfeito pelo salvamento automático', async (t) => {
  const { session, autosave, balanceOf, earn } = await createSlotScenario(t, { [FIRST]: 10 });
  await session.resume(FIRST);
  earn(11);
  assert.equal(await session.importTo(FIRST, dataWith(77), { isReplacing: true }), true);
  earn(12);
  await autosave.save();
  await autosave.leave();
  assert.equal(balanceOf(FIRST), 77);
});

test('sair para o menu grava o que faltava e avisa quando não consegue', async (t) => {
  const { session, database, balanceOf, earn, store } = await createSlotScenario(t, {
    [FIRST]: 10,
  });
  await session.resume(FIRST);
  store.update({ selectedSlot: 7 });
  assert.equal(await session.settle(), true);
  assert.equal(database.slot(FIRST).slots.current.data.selectedSlot, 7);

  database.slot(FIRST).failure = new Error('cheio');
  earn(16);
  assert.equal(await session.settle(), false);
  await session.close();
  assert.equal(session.isPlaying, false);
  assert.equal(balanceOf(FIRST), 10);

  session.playUnsaved();
  assert.equal(await session.settle(), false);
});
