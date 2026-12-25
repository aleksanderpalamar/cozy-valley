import assert from 'node:assert/strict';
import { test } from 'node:test';
import { FACTS, FactId } from '../src/domain/lore/facts.js';
import { learnFacts } from '../src/domain/exploration.js';
import { ChapterId, ChoiceId, MomentId } from '../src/domain/lore/storyIds.js';
import { QuestId, QuestStatus } from '../src/domain/questIds.js';
import { hearChapter, keepMoment } from '../src/domain/story.js';
import { atTime } from '../src/domain/time/timeConfig.js';
import { countItem } from '../src/domain/inventory.js';
import { findGatherSpots } from '../src/domain/gathering.js';
import { createGameState } from '../src/domain/gameState.js';
import { ItemId } from '../src/domain/items.js';
import { advanceClimate } from '../src/domain/climate/climate.js';
import { PointId } from '../src/domain/points.js';
import { RegionId, createRegionMap } from '../src/domain/regions.js';
import { passTime } from '../src/domain/time/passTime.js';
import { createExplorationSession } from '../src/exploration/explorationSession.js';
import { createGameStore } from '../src/gameStore.js';

const spot = findGatherSpots(RegionId.BEACH, createRegionMap(RegionId.BEACH).map).find(
  ({ itemId }) => itemId === ItemId.SHELL,
);
const setUp = () => {
  const store = createGameStore(createGameState());
  const seen = { panels: [], finds: [], failures: [], gathered: [], moments: [] };
  const session = createExplorationSession({
    store,
    presenter: {
      renderPanel: (panel) => seen.panels.push(panel),
      showFind: (find) => seen.finds.push(find),
      showMoment: (momentId) => seen.moments.push(momentId),
      showFailure: (reason) => seen.failures.push(reason),
      showGathered: (itemId) => seen.gathered.push(itemId),
    },
  });
  return { store, session, seen, panel: () => seen.panels.at(-1) };
};

test('examinar abre o texto e avisa só sobre o que é novo', () => {
  const { store, session, seen, panel } = setUp();
  session.inspect(PointId.RUINS_MURAL);
  assert.match(panel().text, /lumeiros/);
  session.confirm();
  assert.equal(session.isOpen(), false);

  session.inspect(PointId.RUINS_MURAL);
  assert.deepEqual(seen.finds, [{ newFacts: [FactId.LUMEIROS], itemId: null }]);
  assert.deepEqual(store.state.exploration.inspected, [PointId.RUINS_MURAL]);
});

test('o caderno reúne as anotações já descobertas', () => {
  const { session, panel } = setUp();
  session.inspect(PointId.HOME_NOTEBOOK);
  assert.equal(panel().options.length, 1);
  session.close();

  session.inspect(PointId.RUINS_MURAL);
  session.close();
  session.inspect(PointId.HOME_NOTEBOOK);
  assert.equal(panel().options[0].label, FACTS[FactId.LUMEIROS].title);
  session.confirm();
  assert.equal(panel().text, FACTS[FactId.LUMEIROS].summary);
  session.confirm();
  assert.equal(panel().options.length, 2);
});

test('coletar guarda o item e o tempo devolve o lugar', () => {
  const { store, session, seen } = setUp();
  session.gather(spot);
  session.gather(spot);
  assert.equal(countItem(store.state.inventory, ItemId.SHELL), 1);
  assert.deepEqual(seen.gathered, [ItemId.SHELL]);
  assert.equal(seen.failures.length, 1);

  store.update(passTime(store.state, spot.respawnMs));
  session.gather(spot);
  assert.equal(countItem(store.state.inventory, ItemId.SHELL), 2);
});

test('chegar a uma região nova é registrado uma única vez', () => {
  const { store, session } = setUp();
  assert.equal(session.arrive('ruins'), true);
  assert.equal(session.arrive('ruins'), false);
  assert.deepEqual(store.state.exploration.visited, ['ruins']);
});

test('o quadro da vila conta o tempo de hoje, o de amanhã e quanto falta para a estação', () => {
  const { session, seen, store } = setUp();
  session.inspect(PointId.VILLAGE_BOARD);
  const [first] = seen.panels;
  assert.match(first.text, /Hoje, 1 de primavera: sol durante o dia\. Amanhã, 2 de primavera: .*Faltam 28 dias para o verão/);
  const clock = { day: 28, minutes: 600 };
  store.update({ clock, climate: advanceClimate(store.state.climate, store.state.calendar, 28) });
  session.inspect(PointId.VILLAGE_BOARD);
  assert.match(seen.panels.at(-1).text, /Amanhã já é verão/);
});

test('um lugar de descanso guarda o momento uma vez e deixa ficar sem cobrar nada', () => {
  const { store, session, seen, panel } = setUp();
  store.update({ clock: { day: 1, minutes: atTime(18) } });
  const { inventory, stamina, economy } = store.state;
  session.inspect(PointId.BEACH_LOG);
  const { text } = panel();
  session.confirm();
  assert.notEqual(panel().text, text);
  const second = panel().text;
  session.confirm();
  assert.notEqual(panel().text, second);
  assert.deepEqual(seen.moments, [MomentId.BEACH_DUSK]);

  store.update({ clock: { day: 1, minutes: atTime(21) } });
  session.confirm();
  assert.match(panel().text, /escureceu/);
  session.choose(1);
  assert.equal(session.isOpen(), false);
  assert.deepEqual([store.state.inventory, store.state.stamina, store.state.economy], [inventory, stamina, economy]);
});

test('a parede dos nomes espera a resposta e depois lembra dela', () => {
  const { store, session, panel } = setUp();
  session.inspect(PointId.CAVE_NAMES);
  assert.equal(panel().options.length, 1);
  store.update({ quests: { [QuestId.LAST_LANTERN]: QuestStatus.ACTIVE } });
  session.inspect(PointId.CAVE_NAMES);
  session.confirm();
  assert.equal(session.isOpen(), false);
  assert.deepEqual(store.state.story.choices, {});

  session.inspect(PointId.CAVE_NAMES);
  session.choose(0);
  assert.equal(store.state.story.choices[ChoiceId.LAST_LANTERN], 'carve');
  session.inspect(PointId.CAVE_NAMES);
  assert.match(panel().text, /Todos os nomes têm lanterna/);
});

test('o caderno guarda moradores, momentos, a linha do tempo e a página de hoje', () => {
  const { store, session, panel } = setUp();
  const allFacts = learnFacts(store.state, Object.values(FactId));
  store.update(keepMoment(hearChapter(allFacts, ChapterId.AMORA_STANDING), MomentId.BEACH_DUSK));
  const read = (label) => {
    session.inspect(PointId.HOME_NOTEBOOK);
    session.choose(panel().options.findIndex((option) => option.label === label));
    return panel().text;
  };
  assert.match(read('Dona Amora'), /comendo em pé/);
  assert.match(read('Momentos guardados'), /lilás/);
  assert.match(read('O tempo do vale'), /300 anos/);
  while (panel().options[0].label === 'Virar a página') session.choose(0);
  assert.match(panel().text, /Agora · O sino responde/);
  assert.match(read('A página de hoje'), /hoje/);
  session.choose(2);
  assert.equal(store.state.story.choices[ChoiceId.TODAY_PAGE], 'blank');
  assert.match(read('A página de hoje'), /página em branco/);
});
