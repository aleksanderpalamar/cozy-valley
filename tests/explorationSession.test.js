import assert from 'node:assert/strict';
import { test } from 'node:test';
import { FACTS, FactId } from '../src/domain/lore/facts.js';
import { countItem } from '../src/domain/inventory.js';
import { createGameState } from '../src/domain/gameState.js';
import { ItemId } from '../src/domain/items.js';
import { PointId } from '../src/domain/points.js';
import { passTime } from '../src/domain/time/passTime.js';
import { createExplorationSession } from '../src/exploration/explorationSession.js';
import { createGameStore } from '../src/gameStore.js';

const spot = { spotId: 'beach:1,1', itemId: ItemId.SHELL, respawnMs: 1000 };
const setUp = () => {
  const store = createGameStore(createGameState());
  const seen = { panels: [], finds: [], failures: [], gathered: [] };
  const session = createExplorationSession({
    store,
    presenter: {
      renderPanel: (panel) => seen.panels.push(panel),
      showFind: (find) => seen.finds.push(find),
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

  store.update(passTime(store.state, 1000));
  session.gather(spot);
  assert.equal(countItem(store.state.inventory, ItemId.SHELL), 2);
});

test('chegar a uma região nova é registrado uma única vez', () => {
  const { store, session } = setUp();
  assert.equal(session.arrive('ruins'), true);
  assert.equal(session.arrive('ruins'), false);
  assert.deepEqual(store.state.exploration.visited, ['ruins']);
});
