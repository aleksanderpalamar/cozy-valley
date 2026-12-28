import assert from 'node:assert/strict';
import { test } from 'node:test';
import { resolveConversation } from '../src/domain/conversation.js';
import { inspectPoint } from '../src/domain/exploration.js';
import { FailureReason } from '../src/domain/failureReason.js';
import { createGameState } from '../src/domain/gameState.js';
import { countItem } from '../src/domain/inventory.js';
import { ItemId } from '../src/domain/items.js';
import { RepairId } from '../src/domain/lighthouse/repairIds.js';
import { REPAIRS, canRepair, isLit, isRestored, kindle, repair } from '../src/domain/lighthouse/repairs.js';
import { MomentId } from '../src/domain/lore/storyIds.js';
import { NpcId } from '../src/domain/npcs.js';
import { PointId } from '../src/domain/points.js';
import { QuestId, QuestStatus, acceptQuest, completeQuest, resolveQuestStatus } from '../src/domain/quests.js';
import { createExplorationSession } from '../src/exploration/explorationSession.js';
import { createGameStore } from '../src/gameStore.js';
import { summarizeQuest } from '../src/village/questSummaries.js';
import { restoreLighthouse, supplied } from './support/lighthouseScenario.js';

const ids = Object.values(RepairId);

const setUp = (state) => {
  const store = createGameStore(state);
  const seen = { panels: [], repairs: [], moments: [], failures: [], lights: 0 };
  const session = createExplorationSession({
    store,
    presenter: {
      renderPanel: (panel) => seen.panels.push(panel),
      showFind: () => {},
      showMoment: (momentId) => seen.moments.push(momentId),
      showFailure: (reason) => seen.failures.push(reason),
      showGathered: () => {},
      showRepair: (pointId) => seen.repairs.push(pointId),
      showFirstLight: () => (seen.lights += 1),
    },
  });
  const labels = () => seen.panels.at(-1).options.map(({ label }) => label);
  return { store, session, seen, labels };
};

test('todo conserto tem recursos do vale, e cada um é gasto uma única vez', () => {
  ids.forEach((repairId) => {
    const before = supplied([repairId]);
    assert.equal(canRepair(before, repairId), true);
    const { ok, state } = repair(before, repairId);
    assert.equal(ok, true);
    REPAIRS[repairId].forEach(({ itemId }) => assert.equal(countItem(state.inventory, itemId), 0));
    assert.deepEqual(state.lighthouse.repaired, [repairId]);
    assert.equal(repair(state, repairId).reason, FailureReason.ALREADY_REPAIRED);
  });
});

test('faltando um recurso, nada é gasto', () => {
  const state = supplied([RepairId.STAIRS], { missing: ItemId.ROPE });
  assert.deepEqual(repair(state, RepairId.STAIRS), { ok: false, reason: FailureReason.MISSING_INGREDIENTS });
  assert.equal(countItem(state.inventory, ItemId.PLANK), 6);
  ['', 'toString', undefined].forEach((id) => assert.equal(repair(state, id).ok, false));
});

test('a luz só acende com tudo consertado, e só uma vez', () => {
  assert.equal(kindle(createGameState()).reason, FailureReason.NOT_RESTORED);
  const partial = restoreLighthouse(createGameState(), ids.slice(1));
  assert.equal(isRestored(partial), false);
  assert.equal(kindle(partial).ok, false);
  const { state } = kindle(restoreLighthouse(createGameState()));
  assert.equal(isLit(state), true);
  assert.deepEqual(state.story.moments, [MomentId.FIRST_LIGHT]);
  assert.equal(kindle(state).ok, false);
});

test('o objetivo da missão aponta o próximo conserto e conta os recursos', () => {
  const asked = acceptQuest(inspectPoint(supplied([RepairId.GEARS]), PointId.BEACH_LIGHTHOUSE).state, QuestId.LIGHTHOUSE);
  assert.equal(asked.ok, true);
  const objectiveOf = (state) => summarizeQuest(state, QuestId.LIGHTHOUSE).objective;
  assert.match(objectiveOf(asked.state), /escada.*Tábua 0\/6 · Pregos 0\/8 · Corda 0\/2/);
  const climbed = restoreLighthouse(asked.state, [RepairId.STAIRS]);
  assert.match(objectiveOf(climbed), /engrenagens.*Minério de ferro 3\/3/);
  assert.match(objectiveOf(restoreLighthouse(asked.state)), /Acenda a luz/);
  assert.match(objectiveOf(kindle(restoreLighthouse(asked.state)).state), /Conte para Pingo/);
});

test('quem acendeu sem pedir também tem o que contar ao Pingo, e recebe só uma vez', () => {
  const { state } = kindle(restoreLighthouse(createGameState()));
  assert.equal(resolveQuestStatus(state, QuestId.LIGHTHOUSE), QuestStatus.ACTIVE);
  const { options } = resolveConversation({ ...state, metNpcs: [NpcId.PINGO] }, NpcId.PINGO);
  assert.match(options[0].label, /farol/);
  const paid = completeQuest(state, QuestId.LIGHTHOUSE);
  assert.equal(paid.state.economy.balance, state.economy.balance + 180);
  assert.equal(completeQuest(paid.state, QuestId.LIGHTHOUSE).ok, false);
});

test('o painel mostra os recursos, conserta com confirmação e avisa quando falta', () => {
  const { store, session, seen, labels } = setUp(supplied([RepairId.STAIRS]));
  session.inspect(PointId.LIGHTHOUSE_STEPS);
  assert.deepEqual(labels(), ['Consertar a escada', 'Agora não']);
  assert.deepEqual(
    seen.panels.at(-1).options[0].ingredients.map(({ owned, required }) => owned >= required),
    [true, true, true],
  );
  session.confirm();
  assert.deepEqual(seen.repairs, [PointId.LIGHTHOUSE_STEPS]);
  assert.deepEqual(store.state.lighthouse.repaired, [RepairId.STAIRS]);
  session.close();
  session.inspect(PointId.LIGHTHOUSE_GEARS);
  session.confirm();
  assert.deepEqual(seen.failures, [FailureReason.MISSING_INGREDIENTS]);
  assert.deepEqual(store.state.lighthouse.repaired, [RepairId.STAIRS]);
});

test('acender passa pelas três páginas e guarda o momento no fim', () => {
  const { store, session, seen, labels } = setUp(restoreLighthouse(createGameState()));
  session.inspect(PointId.LIGHTHOUSE_OIL);
  assert.deepEqual(labels(), ['Fechar']);
  session.close();
  session.inspect(PointId.LIGHTHOUSE_LENS);
  assert.equal(labels()[0], 'Acender a luz');
  session.confirm();
  assert.equal(isLit(store.state), true);
  assert.equal(seen.lights, 1);
  session.confirm();
  assert.deepEqual(seen.moments, []);
  session.confirm();
  assert.deepEqual(seen.moments, [MomentId.FIRST_LIGHT]);
  session.confirm();
  assert.equal(session.isOpen(), false);
  session.inspect(PointId.LIGHTHOUSE_LENS);
  assert.deepEqual(labels(), ['Fechar']);
});
