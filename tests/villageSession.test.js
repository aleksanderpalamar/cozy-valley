import assert from 'node:assert/strict';
import { test } from 'node:test';
import { createGameState } from '../src/domain/gameState.js';
import { addItem, countItem } from '../src/domain/inventory.js';
import { ItemId } from '../src/domain/items.js';
import { NpcId } from '../src/domain/npcs.js';
import { QUESTS, QuestId, QuestStatus, resolveQuestStatus } from '../src/domain/quests.js';
import { createGameStore } from '../src/gameStore.js';
import { createVillageSession } from '../src/village/villageSession.js';

const setUp = () => {
  const store = createGameStore(createGameState());
  const seen = { panels: [], quests: [] };
  const session = createVillageSession({
    store,
    presenter: {
      renderPanel: (panel) => seen.panels.push(panel),
      showQuestChange: (questId, status) => seen.quests.push({ questId, status }),
    },
  });
  const panel = () => seen.panels.at(-1);
  const pick = (pattern) => session.choose(panel().options.findIndex(({ label }) => pattern.test(label)));
  const give = (itemId, quantity) =>
    store.update({ inventory: addItem(store.state.inventory, itemId, quantity).inventory });
  return { store, session, seen, panel, pick, give };
};

test('conversar abre o painel, apresenta o morador uma vez e pode ser fechado', () => {
  const { store, session, panel, pick } = setUp();
  assert.equal(session.isOpen(), false);

  session.talk(NpcId.AMORA);
  const intro = panel().text;
  pick(/Continuar/);
  assert.notEqual(panel().text, intro);
  assert.deepEqual(store.state.metNpcs, [NpcId.AMORA]);

  session.close();
  assert.equal(session.isOpen(), false);
  assert.equal(panel(), null);

  session.talk(NpcId.AMORA);
  assert.notEqual(panel().text, intro);
});

test('missão completa: aceitar, entregar e receber uma única recompensa', () => {
  const { store, session, seen, panel, pick, give } = setUp();
  const { coins } = QUESTS[QuestId.SOUP].reward;
  const balance = store.state.economy.balance;

  session.talk(NpcId.AMORA);
  pick(/Continuar/);
  pick(/Aceitar/);
  session.close();
  give(ItemId.RADISH, 6);
  session.talk(NpcId.AMORA);
  pick(/Entregar/);
  session.talk(NpcId.AMORA);

  assert.equal(panel().options.some(({ label }) => /Entregar|Aceitar/.test(label)), false);
  assert.equal(store.state.economy.balance, balance + coins);
  assert.equal(countItem(store.state.inventory, ItemId.RADISH), 3);
  assert.deepEqual(seen.quests, [
    { questId: QuestId.SOUP, status: QuestStatus.ACTIVE },
    { questId: QuestId.SOUP, status: QuestStatus.COMPLETED },
  ]);
  assert.equal(resolveQuestStatus(store.state, QuestId.SOUP), QuestStatus.COMPLETED);
});

test('a loja compra e vende mantendo o painel aberto e a opção escolhida', () => {
  const { store, session, panel, pick, give } = setUp();
  const balance = store.state.economy.balance;
  const { buyPrices, sellPrices } = store.state.economy;
  give(ItemId.TURNIP, 1);

  session.talk(NpcId.BENTO);
  pick(/Continuar/);
  pick(/mercadorias/);
  pick(/Sementes de rabanete/);
  assert.equal(countItem(store.state.inventory, ItemId.RADISH_SEEDS), 1);
  assert.match(panel().options[panel().selected].label, /Sementes de rabanete/);

  pick(/^Nabo/);
  assert.equal(countItem(store.state.inventory, ItemId.TURNIP), 0);
  assert.equal(
    store.state.economy.balance,
    balance - buyPrices[ItemId.RADISH_SEEDS] + sellPrices[ItemId.TURNIP],
  );
});

test('compra sem saldo mostra o erro e não muda o estado', () => {
  const { store, session, panel, pick } = setUp();
  store.update({ economy: { ...store.state.economy, balance: 0 } });
  session.talk(NpcId.BENTO);
  pick(/Continuar/);
  pick(/mercadorias/);
  const before = store.state;
  pick(/Sementes de abóbora/);

  assert.equal(panel().isError, true);
  assert.equal(store.state, before);
});

test('a navegação percorre as opções em ciclo e confirma a escolhida', () => {
  const { session, panel, pick } = setUp();
  session.talk(NpcId.BENTO);
  pick(/Continuar/);
  const last = panel().options.length - 1;

  session.navigate(-1);
  assert.equal(panel().selected, last);
  session.navigate(1);
  assert.equal(panel().selected, 0);
  session.navigate(-1);
  session.confirm();
  assert.equal(session.isOpen(), false);
});

test('comandos sem painel aberto ou com opção inexistente são ignorados', () => {
  const { session, seen } = setUp();
  session.confirm();
  session.navigate(1);
  session.choose(0);
  session.close();
  assert.equal(seen.panels.length, 0);

  session.talk(NpcId.TICO);
  session.choose(42);
  assert.equal(seen.panels.length, 1);
});
