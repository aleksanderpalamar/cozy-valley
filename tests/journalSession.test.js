import assert from 'node:assert/strict';
import { test } from 'node:test';
import { createGameState } from '../src/domain/gameState.js';
import { noteEvidence } from '../src/domain/inquiry/inquiry.js';
import { CaseId, EvidenceId, EvidenceOrigin, PuzzleId, SketchId } from '../src/domain/inquiry/inquiryIds.js';
import { createDraft, saveNote } from '../src/domain/journal/journal.js';
import { NOTE_LIMITS } from '../src/domain/journal/noteText.js';
import { RefKind } from '../src/domain/journal/references.js';
import { learn } from '../src/domain/library/learning.js';
import { LessonId } from '../src/domain/library/libraryIds.js';
import { PUZZLES } from '../src/domain/lore/inquiries/cases.js';
import { EVIDENCE } from '../src/domain/lore/inquiries/evidence.js';
import { NpcId } from '../src/domain/npcs.js';
import { RegionId } from '../src/domain/regionIds.js';
import { createGameStore } from '../src/gameStore.js';
import { createJournalSession } from '../src/journal/journalSession.js';
import { JournalPage, JournalSection } from '../src/journal/journalPages.js';
import { SKETCH_NAMES } from '../src/journal/sketchNames.js';
import { SKETCHES } from '../src/library/art/signSketches.js';
import { finishCase, gatherEvidence, solutionOf, solveCase } from './support/inquiryScenario.js';

const { WIND, RIVER } = CaseId;
const everyone = () => ({ ...createGameState(), metNpcs: Object.values(NpcId) });

const open = (state = everyone()) => {
  const store = createGameStore(state);
  const views = [];
  const session = createJournalSession({ store, render: (view) => views.push(view) });
  session.open();
  session.openSection(JournalSection.CASES);
  const view = () => views.at(-1);
  const pick = (label) => {
    const index = view().options.findIndex((option) => option.label.startsWith(label));
    assert.notEqual(index, -1, `${label} em ${view().options.map((option) => option.label)}`);
    session.choose(index);
  };
  const labels = () => view().options.map((option) => option.label);
  return { store, session, view, pick, labels };
};

const openPuzzle = (state, caseTitle, puzzleId) => {
  const journal = open(state);
  journal.pick(caseTitle);
  journal.pick(PUZZLES[puzzleId].prompt);
  return journal;
};

test('o diário vazio explica cada parte e não entrega nada', () => {
  const { session, view } = open(createGameState());
  Object.values(JournalSection).forEach((section) => {
    session.openSection(section);
    assert.equal(view().section, section);
    assert.ok(view().text.length > 20);
    assert.equal(view().options.length, section === JournalSection.NOTES ? 1 : 0);
  });
  session.nextPage();
  assert.equal(view().section, JournalSection.QUESTS);
});

test('só aparece o que foi descoberto, separado por tipo de fonte', () => {
  const seen = [EvidenceId.CANTINA_CLOTH, EvidenceId.NILO_WIND, EvidenceId.FERRY_LOG].reduce(noteEvidence, everyone());
  const { session, labels } = open(learn(seen, LessonId.WIND_SIGNS));
  const inSection = (section) => {
    session.openSection(section);
    return labels();
  };
  assert.deepEqual(inSection(JournalSection.CLUES).toSorted(), [EVIDENCE[EvidenceId.CANTINA_CLOTH].title, EVIDENCE[EvidenceId.FERRY_LOG].title].toSorted());
  assert.deepEqual(inSection(JournalSection.ACCOUNTS), [EVIDENCE[EvidenceId.NILO_WIND].title]);
  assert.deepEqual(inSection(JournalSection.KNOWLEDGE), [EVIDENCE[EvidenceId.WIND_CHAPTER].title]);
  assert.equal(inSection(JournalSection.CASES).length, 2);
});

test('a busca ignora acento e caixa, e os filtros combinam', () => {
  const { session, labels, view } = open(gatherEvidence(gatherEvidence(everyone(), WIND), RIVER));
  session.openSection(JournalSection.CLUES);
  const total = labels().length;
  session.filter({ caseId: WIND });
  const inWind = labels().length;
  assert.ok(inWind > 0 && inWind < total);
  session.filter({ category: EvidenceOrigin.RECORD });
  assert.equal(labels().length, 0);
  assert.match(view().text, /filtros/);
  session.filter({ caseId: null });
  assert.ok(labels().length > 0);
  session.filter({ category: null, regionId: RegionId.ROAD, query: 'TÁQUARAS' });
  assert.ok(labels().length > 0 && labels().length < total);
});

test('uma pergunta sem pistas não mostra o enunciado, só o que falta procurar quando pedido', () => {
  const { pick, view, labels } = open(noteEvidence(everyone(), EvidenceId.POT_LID));
  pick('O que o vento');
  Object.values(PUZZLES).forEach(({ prompt }) => assert.ok(!labels().includes(prompt)));
  assert.equal(view().message, null);
  pick('Por onde continuar?');
  assert.ok(view().message.length > 10);
});

test('peças, erro sem castigo, dicas em etapas e resposta certa', () => {
  const state = gatherEvidence(everyone(), WIND);
  const { store, pick, view, labels } = openPuzzle(state, 'O que o vento', PuzzleId.WIND_ROUTE);
  const { pieces } = PUZZLES[PuzzleId.WIND_ROUTE];
  pick('Conferir');
  assert.equal(view().isError, true);
  Object.values(pieces).forEach((label) => pick(label));
  pick('Conferir');
  if (!store.state.inquiry.solved[PuzzleId.WIND_ROUTE]) {
    assert.equal(view().message, PUZZLES[PuzzleId.WIND_ROUTE].miss);
    assert.equal(view().isError, false);
  }
  assert.equal(view().blocks.filter(({ kind }) => kind === 'hint').length, 0);
  pick('Pedir uma dica (0');
  assert.equal(view().blocks.filter(({ kind }) => kind === 'hint').length, 1);
  pick('Limpar');
  solutionOf(PuzzleId.WIND_ROUTE).forEach((pieceId) => pick(pieces[pieceId]));
  pick('Conferir');
  assert.ok(view().blocks.some(({ text }) => text === PUZZLES[PuzzleId.WIND_ROUTE].solved));
  assert.deepEqual(labels(), ['Voltar']);
});

test('com o teclado, os lados trocam a peça de uma linha', () => {
  const state = gatherEvidence(everyone(), WIND);
  const { session, view } = openPuzzle(state, 'O que o vento', PuzzleId.LIGHT_OR_HEAVY);
  const before = view().options[0].detail;
  session.turn(1);
  assert.notEqual(view().options[0].detail, before);
  const chosen = view().options[0].detail;
  session.turn(1);
  session.turn(-1);
  assert.equal(view().options[0].detail, chosen);
  session.navigate(1);
  assert.equal(view().selected, 1);
});

test('uma pista vira anotação com referência, e o texto fica do jeito que a pessoa escreveu', () => {
  const { store, session, pick, view } = open(noteEvidence(everyone(), EvidenceId.POT_LID));
  session.openSection(JournalSection.CLUES);
  pick(EVIDENCE[EvidenceId.POT_LID].title);
  pick('Anotar sobre isto');
  assert.equal(view().page, JournalPage.EDIT);
  session.draft({ text: 'Quem trouxe até aqui?', kind: 'hypothesis' });
  session.addReference({ kind: RefKind.SKETCH, id: SketchId.LID });
  assert.equal(view().form.draft.text, 'Quem trouxe até aqui?');
  session.dropReference(0);
  session.saveDraft();
  const [note] = store.state.journal.notes;
  assert.deepEqual([note.text, note.kind, note.caseId, note.refs], ['Quem trouxe até aqui?', 'hypothesis', WIND, [{ kind: RefKind.SKETCH, id: SketchId.LID }]]);
  assert.equal(view().message, 'Anotação salva.');
});

test('fechar salva o rascunho, descartar não, e rascunho vazio some', () => {
  const { store, session, pick } = open();
  const write = (text) => {
    session.openSection(JournalSection.NOTES);
    pick('Nova anotação');
    session.draft({ text });
  };
  write('fica');
  session.close();
  assert.equal(session.isOpen(), false);
  session.open();
  write('some');
  session.discardDraft();
  write('  ');
  session.close();
  assert.deepEqual(store.state.journal.notes.map(({ text }) => text), ['fica']);
});

test('um rascunho guardado por precaução não se repete e ainda pode ser descartado', () => {
  const { store, session, pick } = open();
  session.openSection(JournalSection.NOTES);
  pick('Nova anotação');
  session.draft({ text: 'meio caminho' });
  session.keepDraft();
  session.keepDraft();
  session.draft({ text: 'inteiro' });
  session.keepDraft();
  assert.deepEqual(store.state.journal.notes.map(({ text }) => text), ['inteiro']);
  session.discardDraft();
  assert.deepEqual(store.state.journal.notes, []);
});

test('com o diário cheio, o texto não se perde: a pessoa decide o que fazer', () => {
  let state = everyone();
  for (let index = 0; index < NOTE_LIMITS.notes; index += 1) state = saveNote(state, createDraft({ text: `${index}` })).state;
  const { session, pick, view } = open(state);
  session.openSection(JournalSection.NOTES);
  pick('Nova anotação');
  session.draft({ text: 'importante' });
  session.close();
  assert.equal(session.isOpen(), true);
  assert.deepEqual([view().isError, view().form.draft.text], [true, 'importante']);
  session.discardDraft();
  session.close();
  assert.equal(session.isOpen(), false);
});

test('editar, reorganizar e apagar com confirmação', () => {
  const state = ['um', 'dois'].reduce((next, title) => saveNote(next, createDraft({ title })).state, everyone());
  const { store, session, pick, view, labels } = open(state);
  session.openSection(JournalSection.NOTES);
  assert.deepEqual(labels(), ['Nova anotação', 'dois', 'um']);
  pick('um');
  pick('Subir na lista');
  pick('Editar');
  session.draft({ title: 'primeiro' });
  session.saveDraft();
  assert.equal(view().blocks[0].title, 'primeiro');
  pick('Apagar');
  pick('Manter');
  assert.equal(store.state.journal.notes.length, 2);
  pick('Apagar');
  pick('Apagar');
  assert.equal(view().page, JournalPage.LIST);
  assert.deepEqual(labels(), ['Nova anotação', 'dois']);
});

test('o diário não opina sobre hipóteses nem adianta o final', () => {
  const written = saveNote(gatherEvidence(everyone(), WIND), createDraft({ text: 'Foi o Pingo?', kind: 'hypothesis', caseId: WIND })).state;
  const { session, pick, view } = open(written);
  session.openSection(JournalSection.NOTES);
  pick('Sem título');
  assert.doesNotMatch(JSON.stringify(view()), /certo|errad|correto|confirmad/i);
  session.openSection(JournalSection.CASES);
  pick('O que o vento');
  assert.ok(!view().blocks.some(({ kind }) => kind === 'solved'));
});

test('investigação respondida diz a quem contar, e a concluída guarda a escolha', () => {
  const ready = open(solveCase(gatherEvidence(everyone(), WIND), WIND));
  ready.pick('O que o vento');
  assert.match(ready.view().blocks[0].text, /Bento/);
  const done = open(finishCase(everyone(), WIND, 'together'));
  done.pick('O que o vento');
  assert.equal(done.view().blocks.length, 2);
  assert.ok(!done.labels().includes('Por onde continuar?'));
});

test('cada símbolo tem desenho e nome próprios', () => {
  const ids = Object.values(SketchId).toSorted();
  assert.deepEqual(Object.keys(SKETCHES).toSorted(), ids);
  assert.deepEqual(Object.keys(SKETCH_NAMES).toSorted(), ids);
  assert.equal(new Set(Object.values(SKETCHES).map((rows) => rows.join('/'))).size, ids.length);
  assert.equal(new Set(Object.values(SKETCH_NAMES)).size, ids.length);
  Object.values(SKETCHES).forEach((rows) => assert.equal(new Set(rows.map(({ length }) => length)).size, 1));
});
