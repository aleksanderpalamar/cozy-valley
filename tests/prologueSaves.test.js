import assert from 'node:assert/strict';
import { test } from 'node:test';
import { createGameState } from '../src/domain/gameState.js';
import { PrologueStatus, completePrologue } from '../src/domain/prologue/prologueStatus.js';
import { RegionId } from '../src/domain/regions.js';
import { createSaveCodec } from '../src/saves/saveCodec.js';
import { Notice } from '../src/saves/saveMessages.js';
import { findSaveIssues } from '../src/saves/saveSchema.js';
import { SlotId } from '../src/saves/slots.js';
import { chooseOpening } from '../src/scenes/chooseOpening.js';
import { SceneKey } from '../src/scenes/sceneKeys.js';
import { createSlotScenario, dataWith } from './support/slotScenario.js';
import { withOldCharacter } from './support/oldCharacter.js';

const { FIRST, SECOND } = SlotId;

test('partida nova abre no prólogo, e já fica salva como não vista', async (t) => {
  const { session, store, recordsOf } = await createSlotScenario(t);
  const trip = await session.startNew(FIRST, { isReplacing: false });
  assert.equal(recordsOf(FIRST).current.data.prologue, PrologueStatus.PENDING);
  assert.deepEqual(chooseOpening(trip, store.state), { sceneKey: SceneKey.PROLOGUE, data: { trip } });
});

test('recarregar no meio recomeça o prólogo com a mesma partida inicial, sem duplicar nada', async (t) => {
  const { session, store } = await createSlotScenario(t);
  await session.startNew(FIRST, { isReplacing: false });
  const started = store.state;
  await session.close();
  store.update(createGameState());
  const { trip } = await session.resume(FIRST);
  assert.deepEqual(store.state, started);
  assert.equal(trip.notice, Notice.CONTROLS);
  assert.equal(chooseOpening(trip, store.state).sceneKey, SceneKey.PROLOGUE);
});

test('depois de visto, continuar vai direto para o vale, em cada slot por si', async (t) => {
  const { session, store, autosave, recordsOf } = await createSlotScenario(t);
  await session.startNew(FIRST, { isReplacing: false });
  await session.close();
  await session.startNew(SECOND, { isReplacing: false });
  store.update(completePrologue(store.state));
  await autosave.save();
  await session.close();
  assert.equal(recordsOf(FIRST).current.data.prologue, PrologueStatus.PENDING);
  const { trip } = await session.resume(SECOND);
  assert.deepEqual(chooseOpening(trip, store.state), { sceneKey: RegionId.FARM, data: trip });
  assert.equal(completePrologue(store.state), store.state);
});

test('partidas da versão 13 já começaram, então não veem a abertura à força', () => {
  const { prologue, ...data } = dataWith(145);
  const codec = createSaveCodec({ version: 13, migrations: {}, findIssues: () => [] });
  const { ok, save } = createSaveCodec().open(structuredClone(codec.seal({ data: withOldCharacter(data, 13), revision: 3, savedAt: 7 })));
  assert.equal(ok, true);
  assert.deepEqual(save.data, { ...structuredClone(data), prologue: PrologueStatus.DONE });
});

test('um estado de prólogo desconhecido deixa o save inválido', () => {
  const data = dataWith(145);
  [null, undefined, true, 'constructor'].forEach((prologue) =>
    assert.deepEqual(findSaveIssues({ ...data, prologue }), ['prologue']),
  );
});
