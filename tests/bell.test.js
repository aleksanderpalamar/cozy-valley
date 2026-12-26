import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { isBellRung, ringBell } from '../src/domain/bell.js';
import { resolveConversation } from '../src/domain/conversation.js';
import { inspectPoint } from '../src/domain/exploration.js';
import { FailureReason } from '../src/domain/failureReason.js';
import { createGameState } from '../src/domain/gameState.js';
import { countItem } from '../src/domain/inventory.js';
import { ItemId } from '../src/domain/items.js';
import { FactId } from '../src/domain/lore/facts.js';
import { MomentId } from '../src/domain/lore/storyIds.js';
import { NpcId } from '../src/domain/npcs.js';
import { PointId } from '../src/domain/points.js';
import { QuestId, QuestStatus, acceptQuest, completeQuest, resolveQuestStatus } from '../src/domain/quests.js';
import { atTime } from '../src/domain/time/timeConfig.js';
import { REST_FRAME, TOLL_EVERY_MS, isSwinging, swingFrame } from '../src/exploration/bellSwing.js';
import { createExplorationSession } from '../src/exploration/explorationSession.js';
import { createGameStore } from '../src/gameStore.js';

const withClapper = () => inspectPoint(createGameState(), PointId.CAVE_CHEST).state;
const inspectBell = (state) => inspectPoint(state, PointId.RUINS_BELL);

const setUp = (state) => {
  const store = createGameStore(state);
  const seen = { panels: [], tolls: [], moments: [], finds: [] };
  const session = createExplorationSession({
    store,
    presenter: {
      renderPanel: (panel) => seen.panels.push(panel),
      showFind: (find) => seen.finds.push(find),
      showMoment: (momentId) => seen.moments.push(momentId),
      showFailure: () => {},
      showGathered: () => {},
      ringBell: (toll) => seen.tolls.push(toll),
    },
  });
  const panel = () => seen.panels.at(-1);
  const pick = (label) => session.choose(panel().options.findIndex((option) => label.test(option.label)));
  return { store, session, seen, panel, pick };
};

test('tocar o sino usa o badalo uma única vez e devolve a voz a Alto-Lume', () => {
  const first = ringBell(withClapper());
  assert.equal(first.isFirst, true);
  assert.equal(countItem(first.state.inventory, ItemId.BELL_TONGUE), 0);
  assert.equal(isBellRung(first.state), true);
  assert.ok(first.state.exploration.facts.includes(FactId.BELL_VOICE));
  assert.deepEqual(first.state.story.moments, [MomentId.FIRST_TOLL]);

  const again = ringBell(first.state);
  assert.equal(again.isFirst, false);
  assert.equal(again.state, first.state);
});

test('sem o badalo o sino continua mudo', () => {
  assert.deepEqual(ringBell(createGameState()), { ok: false, reason: FailureReason.NOT_ENOUGH_ITEMS });
});

test('o texto do sino acompanha onde está o badalo', () => {
  const silent = inspectBell(createGameState()).text;
  const ready = inspectBell(withClapper()).text;
  const { inventory } = createGameState();
  const away = inspectBell({ ...withClapper(), inventory }).text;
  const rung = inspectBell(ringBell(withClapper()).state).text;
  assert.equal(new Set([silent, ready, away, rung]).size, 4);
  assert.match(away, /baú/);
});

test('o Nilo reconhece quem tocou, tenha pedido antes ou não, e paga só uma vez', () => {
  const asked = acceptQuest(inspectBell(withClapper()).state, QuestId.BELL).state;
  [withClapper(), asked].forEach((before) => {
    assert.equal(completeQuest(asked, QuestId.BELL).reason, FailureReason.QUEST_NOT_ACTIVE);
    const { state } = ringBell(before);
    assert.equal(resolveQuestStatus(state, QuestId.BELL), QuestStatus.ACTIVE);
    const { options } = resolveConversation({ ...state, metNpcs: [NpcId.NILO] }, NpcId.NILO);
    assert.match(options[0].label, /sino/);
    const paid = completeQuest(state, QuestId.BELL);
    assert.equal(paid.state.economy.balance, state.economy.balance + 100);
    assert.equal(completeQuest(paid.state, QuestId.BELL).ok, false);
  });
});

test('uma partida que já entregou o badalo ao Nilo pode tocar o sino', () => {
  const state = createGameState();
  const old = {
    ...state,
    quests: { [QuestId.BELL]: QuestStatus.COMPLETED },
    exploration: { ...state.exploration, facts: [FactId.SILENT_BELL, FactId.BELL_VOICE] },
  };
  const { ok, isFirst, state: rung } = ringBell(old);
  assert.deepEqual([ok, isFirst], [true, false]);
  assert.equal(resolveQuestStatus(rung, QuestId.BELL), QuestStatus.COMPLETED);
});

test('com o badalo na mochila dá para prender, desistir sem perder nada e tocar', () => {
  const { store, session, seen, panel, pick } = setUp(withClapper());
  session.inspect(PointId.RUINS_BELL);
  pick(/Prender/);
  pick(/Guardar/);
  assert.equal(session.isOpen(), false);
  assert.equal(countItem(store.state.inventory, ItemId.BELL_TONGUE), 1);

  session.inspect(PointId.RUINS_BELL);
  pick(/Prender/);
  pick(/Tocar/);
  assert.deepEqual(seen.tolls, [{ isFirst: true }]);
  assert.equal(isBellRung(store.state), true);
  const texts = [panel().text];
  while (panel().options[0].label === 'Continuar ouvindo') {
    session.confirm();
    texts.push(panel().text);
  }
  assert.equal(new Set(texts).size, 3);
  assert.match(texts.join(' '), /braseiros.*mar.*vovô/s);
  assert.deepEqual(seen.moments, [MomentId.FIRST_TOLL]);
  session.confirm();
  assert.equal(session.isOpen(), false);
});

test('fechar no meio da cena não desfaz o toque', () => {
  const { store, session, pick } = setUp(withClapper());
  session.inspect(PointId.RUINS_BELL);
  pick(/Prender/);
  pick(/Tocar/);
  session.close();
  assert.equal(isBellRung(store.state), true);
});

test('depois disso o sino toca quando quiser, e cada hora do dia responde do seu jeito', () => {
  const { store, session, seen, panel, pick } = setUp(ringBell(withClapper()).state);
  const texts = [6, 10, 18, 22].map((hour) => {
    store.update({ clock: { day: 1, minutes: atTime(hour) } });
    session.inspect(PointId.RUINS_BELL);
    pick(/Tocar/);
    const { text } = panel();
    session.close();
    return text;
  });
  assert.equal(new Set(texts).size, 4);
  assert.match(texts[2], /trabalho/);
  assert.equal(seen.tolls.length, 4);
  assert.ok(seen.tolls.every(({ isFirst }) => !isFirst));
});

test('sem o badalo não aparece opção de tocar', () => {
  const { session, panel } = setUp(createGameState());
  session.inspect(PointId.RUINS_BELL);
  assert.deepEqual(panel().options.map(({ label }) => label), ['Fechar']);
});

test('o sino balança para os dois lados e termina parado', () => {
  const frames = Array.from({ length: 200 }, (_, step) => swingFrame(step * 60, 3));
  assert.equal(Math.min(...frames), 0);
  assert.equal(Math.max(...frames), 4);
  assert.equal(frames.at(-1), REST_FRAME);
  assert.equal(isSwinging(0, 1), true);
  assert.equal(isSwinging(TOLL_EVERY_MS * 4, 1), false);
});

test('o desenho do sino existe em todas as folhas de objetos', () => {
  const atlas = JSON.parse(readFileSync(new URL('../public/assets/props.json', import.meta.url), 'utf8'));
  ['bell-tower-1', 'bell-0', 'bell-1', 'bell-2', 'bell-3', 'bell-4'].forEach((frame) =>
    assert.ok(atlas.frames[frame], frame),
  );
});
