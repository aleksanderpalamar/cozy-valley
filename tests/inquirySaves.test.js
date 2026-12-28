import assert from 'node:assert/strict';
import { test } from 'node:test';
import { createGameState } from '../src/domain/gameState.js';
import { askHint, attemptPuzzle } from '../src/domain/inquiry/casework.js';
import { concludeCase, noteEvidence, reconcile } from '../src/domain/inquiry/inquiry.js';
import { CaseId, EvidenceId, PuzzleId } from '../src/domain/inquiry/inquiryIds.js';
import { createDraft, saveNote } from '../src/domain/journal/journal.js';
import { RefKind } from '../src/domain/journal/references.js';
import { NpcId } from '../src/domain/npcs.js';
import { restUntil } from '../src/domain/rest.js';
import { createSaveCodec } from '../src/saves/saveCodec.js';
import { captureSaveData, restoreGameState } from '../src/saves/saveData.js';
import { SAVE_VERSION } from '../src/saves/saveMigrations.js';
import { findSaveIssues, isValidSaveData } from '../src/saves/saveSchema.js';
import { createSaveVault } from '../src/saves/saveVault.js';
import { finishCase, gatherEvidence } from './support/inquiryScenario.js';
import { createAdvancedState, createMemoryDatabase } from './support/saveFixtures.js';
import { withOldCharacter } from './support/oldCharacter.js';

const copy = (value) => JSON.parse(JSON.stringify(value));
const { WIND, RIVER } = CaseId;
const sleuth = (endingId = 'board') => {
  const known = { ...createAdvancedState(), metNpcs: Object.values(NpcId) };
  const done = finishCase(known, WIND, endingId);
  const midway = askHint(gatherEvidence(done, RIVER), PuzzleId.REED_VOICES);
  const tried = attemptPuzzle(midway, PuzzleId.REED_VOICES, ['short', 'long', 'middle']).state;
  const refs = [{ kind: RefKind.EVIDENCE, id: EvidenceId.POT_LID }, { kind: RefKind.MOMENT, day: 3, minutes: 612 }];
  return saveNote(tried, createDraft({ title: 'Quem?', text: '<b>Pés pequenos</b>', caseId: WIND, refs })).state;
};

test('uma partida da versão 20 ganha diário e investigações vazios e mantém todo o resto', () => {
  const { inquiry: _inquiry, journal: _journal, ...old } = captureSaveData(createAdvancedState());
  const codec = createSaveCodec({ version: 20, migrations: {}, findIssues: () => [] });
  const { ok, save } = createSaveCodec().open(copy(codec.seal({ data: withOldCharacter(old, 20), revision: 4, savedAt: 7 })));
  assert.equal(ok, true);
  assert.equal(save.version, SAVE_VERSION);
  const { inquiry, journal, ...kept } = save.data;
  assert.deepEqual(kept, copy(old));
  assert.deepEqual({ inquiry, journal }, { inquiry: createGameState().inquiry, journal: createGameState().journal });
});

test('pistas, tentativas, dicas, finais e anotações voltam iguais, sem repetir nada ao dormir', () => {
  const state = reconcile(sleuth(), WIND);
  const data = copy(captureSaveData(state));
  assert.deepEqual(findSaveIssues(data), []);
  const restored = restoreGameState(data);
  assert.deepEqual([restored.inquiry, restored.journal], [state.inquiry, state.journal]);
  const slept = restUntil(restored, { day: 4, minutes: 480 });
  assert.deepEqual([slept.inquiry, slept.journal], [state.inquiry, state.journal]);
  assert.equal(concludeCase(slept, WIND, 'together'), slept);
  assert.equal(noteEvidence(slept, EvidenceId.POT_LID), slept);
});

test('investigações adulteradas são recusadas', () => {
  const data = copy(captureSaveData(sleuth()));
  const { inquiry } = data;
  const without = (log, id) => Object.fromEntries(Object.entries(log).filter(([key]) => key !== id));
  [
    null,
    [],
    { ...inquiry, evidence: { ...inquiry.evidence, dragao: { day: 1, minutes: 1 } } },
    { ...inquiry, evidence: { ...inquiry.evidence, [EvidenceId.SACI_CHAPTER]: { day: 1, minutes: 1 } } },
    { ...inquiry, evidence: { ...inquiry.evidence, [EvidenceId.POT_LID]: { day: 99, minutes: 1 } } },
    { ...inquiry, evidence: without(inquiry.evidence, EvidenceId.POT_LID) },
    { ...inquiry, started: without(inquiry.started, WIND) },
    { ...inquiry, started: { ...inquiry.started, [CaseId.STONES]: 1 } },
    { ...inquiry, attempts: without(inquiry.attempts, PuzzleId.WIND_ROUTE) },
    { ...inquiry, attempts: { ...inquiry.attempts, [PuzzleId.WIND_ROUTE]: { count: 1, answer: ['farm', 'bridge', 'village'] } } },
    { ...inquiry, attempts: { ...inquiry.attempts, [PuzzleId.WIND_ROUTE]: { count: 0, answer: ['village', 'bridge', 'farm'] } } },
    { ...inquiry, attempts: { ...inquiry.attempts, [PuzzleId.FIVE_MARKS]: { count: 1, answer: {} } } },
    { ...inquiry, hints: { [PuzzleId.REED_VOICES]: 9 } },
    { ...inquiry, solved: without(inquiry.solved, PuzzleId.CAREFUL_HANDS) },
    { ...inquiry, solved: { ...inquiry.solved, [PuzzleId.REED_VOICES]: 3 } },
    { ...inquiry, endings: { [WIND]: { endingId: 'x', day: 3 } } },
    { ...inquiry, endings: { ...inquiry.endings, [RIVER]: { endingId: 'keep', day: 3 } } },
    { ...inquiry, reconciled: [RIVER] },
    { ...inquiry, reconciled: [WIND, WIND] },
  ].forEach((changed, index) => assert.equal(isValidSaveData({ ...data, inquiry: changed }), false, `caso ${index}`));
  assert.equal(isValidSaveData({ ...data, metNpcs: [NpcId.TICO, NpcId.AMORA] }), false);
});

test('anotações adulteradas são recusadas', () => {
  const data = copy(captureSaveData(sleuth()));
  const [note] = data.journal.notes;
  const withNote = (changes) => ({ ...data.journal, notes: [{ ...note, ...changes }] });
  [
    null,
    { ...data.journal, notes: {} },
    { ...data.journal, lastNoteId: 0 },
    { ...data.journal, notes: [note, note] },
    withNote({ text: 'x'.repeat(5000) }),
    withNote({ text: { toString: 'x' } }),
    withNote({ title: 'linha\noutra' }),
    withNote({ text: 'a\u202Eb' }),
    withNote({ title: '', text: '', refs: [] }),
    withNote({ kind: 'certeza' }),
    withNote({ caseId: 'constructor' }),
    withNote({ caseId: CaseId.STONES }),
    withNote({ refs: [{ kind: RefKind.EVIDENCE, id: EvidenceId.HOME_STONE }] }),
    withNote({ refs: Array(99).fill({ kind: RefKind.MOMENT, day: 1, minutes: 1 }) }),
    withNote({ day: 99 }),
  ].forEach((journal, index) => assert.equal(isValidSaveData({ ...data, journal }), false, `caso ${index}`));
});

test('cada slot guarda o próprio diário', async () => {
  const database = createMemoryDatabase();
  const states = [createGameState(), sleuth('together'), sleuth('wonder')];
  const vaults = states.map((_, slot) => createSaveVault({ storage: database.slot(slot), codec: createSaveCodec() }));
  await Promise.all(vaults.map((vault, slot) => vault.save(captureSaveData(states[slot]))));
  const loaded = await Promise.all(vaults.map((vault) => vault.load()));
  loaded.forEach(({ save }, slot) => {
    const { inquiry, journal } = restoreGameState(save.data);
    assert.deepEqual({ inquiry, journal }, { inquiry: states[slot].inquiry, journal: states[slot].journal });
  });
});
