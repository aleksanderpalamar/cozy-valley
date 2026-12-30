import assert from 'node:assert/strict';
import { test } from 'node:test';
import { Karma, measureReputation, resolveKarma } from '../src/domain/bondLevels.js';
import { advanceClimate } from '../src/domain/climate/climate.js';
import { resolveConversation } from '../src/domain/conversation.js';
import { inspectPoint } from '../src/domain/exploration.js';
import { ConversationAction } from '../src/domain/conversationOptions.js';
import { FailureReason } from '../src/domain/failureReason.js';
import { createGameState } from '../src/domain/gameState.js';
import { PuzzleStatus, askHint, attemptPuzzle, findLead, hasEvidence, resolvePuzzleStatus } from '../src/domain/inquiry/casework.js';
import { concludeCase, countHints, findStrain, isReadyToConclude, isStarted, noteEvidence, reconcile } from '../src/domain/inquiry/inquiry.js';
import { CaseId, EvidenceId, PuzzleId } from '../src/domain/inquiry/inquiryIds.js';
import { findInquirySigns } from '../src/domain/inquiry/inquirySigns.js';
import { askWitness, listInquiryOptions, listTestimonies } from '../src/domain/inquiry/inquiryTalk.js';
import { seeClue } from '../src/domain/legends/folklore.js';
import { ClueId } from '../src/domain/legends/legendIds.js';
import { SignKind } from '../src/domain/legends/signKinds.js';
import { learn } from '../src/domain/library/learning.js';
import { LessonId } from '../src/domain/library/libraryIds.js';
import { CASES } from '../src/domain/lore/inquiries/cases.js';
import { EVIDENCE } from '../src/domain/lore/inquiries/evidence.js';
import { listEntries } from '../src/journal/entries.js';
import { NpcId } from '../src/domain/npcs.js';
import { PointId } from '../src/domain/pointIds.js';
import { RegionId } from '../src/domain/regionIds.js';
import { finishCase, gatherEvidence, solutionOf, solveCase } from './support/inquiryScenario.js';

const { WIND, RIVER, STONES } = CaseId;
const everyone = () => ({ ...createGameState(), metNpcs: Object.values(NpcId), clock: { day: 3, minutes: 840 } });
const signIds = (state, regionId) => findInquirySigns(state, regionId).map(({ signId }) => signId);

test('uma investigação começa por qualquer pista vista ou ouvida, em qualquer ordem', () => {
  Object.entries(EVIDENCE)
    .filter(([, { source }]) => source !== 'known')
    .forEach(([evidenceId, { caseId }]) => {
      const state = noteEvidence(everyone(), evidenceId);
      assert.ok(isStarted(state, caseId), evidenceId);
      assert.equal(noteEvidence(state, evidenceId), state);
    });
  assert.equal(noteEvidence(everyone(), 'constructor').inquiry.evidence.constructor, Object);
});

test('livro lido e pista de lenda contam, mas não começam nada sozinhos', () => {
  const read = learn(everyone(), LessonId.SACI_TALES);
  assert.ok(hasEvidence(read, EvidenceId.SACI_CHAPTER));
  assert.ok(!hasEvidence(everyone(), EvidenceId.SACI_CHAPTER));
  assert.ok(hasEvidence(seeClue(read, ClueId.KNOTTED_STRING), EvidenceId.KNOTTED_STRING));
  assert.equal(isStarted(read, WIND), false);
  assert.equal(noteEvidence(read, EvidenceId.SACI_CHAPTER), read);
});

test('pela observação e pela conversa, tudo é alcançável em poucos dias', () => {
  let state = everyone();
  for (let day = 1; day <= 4; day += 1) {
    [7, 13, 18, 21].forEach((hour) => {
      state = { ...state, clock: { day, minutes: hour * 60 }, climate: advanceClimate(state.climate, state.calendar, day) };
      Object.values(RegionId).forEach((regionId) =>
        findInquirySigns(state, regionId)
          .filter(({ signKind }) => signKind === SignKind.EVIDENCE)
          .forEach(({ signId }) => {
            state = noteEvidence(state, signId);
          }),
      );
      Object.values(NpcId).forEach((npcId) =>
        listTestimonies(state, npcId).forEach(({ action }) => {
          state = askWitness(state, action.evidenceId).state;
        }),
      );
    });
  }
  Object.values(PointId).forEach((pointId) => {
    state = inspectPoint(state, pointId).state ?? state;
  });
  Object.keys(CASES).forEach((caseId) => {
    assert.equal(findLead(state, caseId), null, caseId);
    state = solveCase(state, caseId);
    assert.ok(isReadyToConclude(state, caseId), caseId);
  });
});

test('uma pista perdida continua lá no dia seguinte', () => {
  const night = { ...noteEvidence(everyone(), EvidenceId.CANTINA_CLOTH), clock: { day: 20, minutes: 60 } };
  assert.ok(signIds(night, RegionId.ROAD).includes(EvidenceId.POT_LID));
  assert.ok(!signIds(night, RegionId.ROAD).includes(EvidenceId.TREE_RIBBON));
});

test('toda pista encontrada sai do cenário e continua inteira no diário', () => {
  Object.entries(EVIDENCE)
    .filter(([, { place }]) => place)
    .forEach(([evidenceId, { regionId, title, text }]) => {
      const state = noteEvidence(everyone(), evidenceId);
      assert.ok(!signIds(state, regionId).includes(evidenceId), evidenceId);
      assert.ok(hasEvidence(state, evidenceId), evidenceId);
      const page = listEntries(state).find((entry) => entry.title === title);
      assert.equal(page?.text, text, evidenceId);
    });
});

test('a pedra do recado não se destaca das outras da fila, e a fila some com o recado', () => {
  const reading = noteEvidence(everyone(), EvidenceId.LAKE_STONE);
  const row = findInquirySigns(reading, RegionId.FARM).filter(({ label }) => label === 'Pedra da fila');
  assert.equal(row.length, 7);
  row.forEach(({ isQuiet, caption }) => assert.deepEqual([isQuiet, caption], [true, null]));
  const found = noteEvidence(reading, EvidenceId.HOME_STONE);
  assert.ok(!findInquirySigns(found, RegionId.FARM).some(({ label }) => label === 'Pedra da fila'));
});

test('a pergunta só abre com as pistas que a explicam, e qualquer fonte equivalente serve', () => {
  let state = [EvidenceId.THREE_NOTES, EvidenceId.HANGING_REEDS].reduce(noteEvidence, everyone());
  assert.equal(resolvePuzzleStatus(state, PuzzleId.REED_VOICES), PuzzleStatus.WAITING);
  assert.deepEqual(attemptPuzzle(state, PuzzleId.REED_VOICES, solutionOf(PuzzleId.REED_VOICES)), { ok: false, reason: FailureReason.PUZZLE_CLOSED });
  assert.match(findLead(state, RIVER), /livro|barqueiros/);
  assert.equal(resolvePuzzleStatus(learn(state, LessonId.WATER_SOUNDS), PuzzleId.REED_VOICES), PuzzleStatus.OPEN);
  assert.equal(resolvePuzzleStatus(noteEvidence(state, EvidenceId.CORA_SIGNALS), PuzzleId.REED_VOICES), PuzzleStatus.OPEN);
  state = noteEvidence(noteEvidence(everyone(), EvidenceId.JASMIM_SONG), EvidenceId.HANGING_REEDS);
  assert.equal(resolvePuzzleStatus(learn(state, LessonId.WATER_SOUNDS), PuzzleId.REED_VOICES), PuzzleStatus.OPEN);
});

test('errar só registra a tentativa, e acertar vale uma vez', () => {
  const ready = gatherEvidence(everyone(), WIND);
  const wrong = attemptPuzzle(ready, PuzzleId.WIND_ROUTE, ['farm', 'village', 'bridge']);
  assert.deepEqual([wrong.ok, wrong.isRight], [true, false]);
  assert.deepEqual({ ...wrong.state, inquiry: ready.inquiry }, ready);
  assert.deepEqual(wrong.state.inquiry.solved, {});
  const right = attemptPuzzle(wrong.state, PuzzleId.WIND_ROUTE, solutionOf(PuzzleId.WIND_ROUTE));
  assert.equal(right.isRight, true);
  assert.equal(right.state.inquiry.attempts[PuzzleId.WIND_ROUTE].count, 2);
  assert.equal(attemptPuzzle(right.state, PuzzleId.WIND_ROUTE, solutionOf(PuzzleId.WIND_ROUTE)).ok, false);
  assert.equal(attemptPuzzle(ready, PuzzleId.WIND_ROUTE, ['farm']).reason, FailureReason.ANSWER_INCOMPLETE);
  assert.equal(attemptPuzzle(ready, 'toString', []).ok, false);
});

test('dicas são pedidas uma a uma, param na terceira e não mudam mais nada', () => {
  let state = gatherEvidence(everyone(), WIND);
  for (let asked = 1; asked <= 5; asked += 1) {
    state = askHint(state, PuzzleId.LIGHT_OR_HEAVY);
    assert.equal(countHints(state, PuzzleId.LIGHT_OR_HEAVY), Math.min(asked, 3));
  }
  assert.equal(askHint(everyone(), PuzzleId.LIGHT_OR_HEAVY).inquiry.hints[PuzzleId.LIGHT_OR_HEAVY], undefined);
  assert.equal(measureReputation(state, NpcId.BENTO), measureReputation(everyone(), NpcId.BENTO));
});

test('só dá para concluir com tudo respondido, e uma conclusão não se repete', () => {
  const ready = gatherEvidence(everyone(), WIND);
  assert.equal(concludeCase(ready, WIND, 'together'), ready);
  const done = finishCase(everyone(), WIND, 'together');
  assert.equal(done.inquiry.endings[WIND].endingId, 'together');
  assert.equal(concludeCase(done, WIND, 'board'), done);
  assert.equal(concludeCase(solveCase(ready, WIND), WIND, 'toString').inquiry.endings[WIND], undefined);
  assert.equal(measureReputation(done, NpcId.BENTO), measureReputation(everyone(), NpcId.BENTO) + 2);
  assert.equal(resolveKarma(done, NpcId.BENTO), Karma.SEEDS);
});

test('o quadro da praça magoa o Pingo, e a conversa conserta', () => {
  const hasty = finishCase(everyone(), WIND, 'board');
  assert.equal(findStrain(hasty, NpcId.PINGO), WIND);
  assert.equal(resolveKarma(hasty, NpcId.PINGO), Karma.KNOT);
  const [repair] = listInquiryOptions(hasty, NpcId.PINGO);
  assert.equal(repair.action.type, ConversationAction.RECONCILE);
  const mended = reconcile(hasty, WIND);
  assert.equal(findStrain(mended, NpcId.PINGO), null);
  assert.equal(resolveKarma(mended, NpcId.PINGO), Karma.BLANK);
  assert.equal(reconcile(mended, WIND), mended);
  const kind = finishCase(everyone(), WIND, 'together');
  assert.equal(reconcile(kind, WIND), kind);
});

test('quem ouve a conclusão é o morador certo, e as falas lembram do final', () => {
  const ready = solveCase(gatherEvidence(everyone(), STONES), STONES);
  const labels = (npcId) => resolveConversation(ready, npcId).options.map(({ label }) => label);
  assert.ok(labels(NpcId.CELINA).some((label) => label.startsWith('Contar o que descobriu')));
  assert.ok(!labels(NpcId.NILO).some((label) => label.startsWith('Contar o que descobriu')));
});

test('depois do final, as pistas saem do caminho e fica um traço da escolha', () => {
  const done = finishCase(everyone(), RIVER, 'share');
  const signs = findInquirySigns(done, RegionId.ROAD);
  assert.ok(!signs.some(({ signId }) => signId === EvidenceId.HANGING_REEDS));
  assert.equal(signs.find(({ signId }) => signId === `${RIVER}-trace`).text, CASES[RIVER].endings.share.trace);
});
