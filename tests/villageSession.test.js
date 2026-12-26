import assert from 'node:assert/strict';
import { test } from 'node:test';
import { ringBell } from '../src/domain/bell.js';
import { Doing } from '../src/domain/agendaBlocks.js';
import { createGameState } from '../src/domain/gameState.js';
import { addItem, countItem } from '../src/domain/inventory.js';
import { learnFacts } from '../src/domain/exploration.js';
import { FactId } from '../src/domain/lore/facts.js';
import { ItemId } from '../src/domain/items.js';
import { NpcId } from '../src/domain/npcs.js';
import { QUESTS, QuestId, QuestStatus, resolveQuestStatus } from '../src/domain/quests.js';
import { atTime } from '../src/domain/time/timeConfig.js';
import { createGameStore } from '../src/gameStore.js';
import { createVillageSession } from '../src/village/villageSession.js';

const setUp = () => {
  const store = createGameStore({
    ...createGameState(),
    clock: { day: 1, minutes: atTime(10) },
  });
  const seen = { panels: [], quests: [], facts: [] };
  const session = createVillageSession({
    store,
    resolveScene: () => ({ doing: Doing.WORK }),
    presenter: {
      renderPanel: (panel) => seen.panels.push(panel),
      showQuestChange: (questId, status) => seen.quests.push({ questId, status }),
      showFacts: (factIds) => seen.facts.push(factIds),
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
  pick(/Meu nome é/);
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
  pick(/Meu nome é/);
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
  pick(/Meu nome é/);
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
  pick(/Meu nome é/);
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
  pick(/Meu nome é/);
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

test('perguntar sobre um assunto revela o fato e guarda a anotação', () => {
  const { store, session, seen, panel, pick } = setUp();
  store.update({ metNpcs: [NpcId.CORA] });
  session.talk(NpcId.CORA);
  pick(/Conversar/);
  pick(/farol/);
  assert.match(panel().text, /óleo/);
  assert.deepEqual(store.state.exploration.facts, [FactId.SEA_LANTERN]);
  assert.deepEqual(seen.facts, [[FactId.SEA_LANTERN]]);

  pick(/Perguntar mais/);
  pick(/^Pingo/);
  assert.match(panel().text, /neto/);
  assert.equal(seen.facts.length, 1);
  pick(/Até logo/);
  assert.equal(session.isOpen(), false);
});

test('um morador não puxa um assunto que o jogador ainda não descobriu', () => {
  const { store, session, panel, pick } = setUp();
  store.update({ metNpcs: [NpcId.CORA] });
  session.talk(NpcId.CORA);
  pick(/Conversar/);
  assert.equal(panel().options.some(({ label }) => /garrafa/.test(label)), false);
  pick(/Voltar/);
  assert.equal(panel().options.some(({ label }) => /Conversar/.test(label)), true);
});

test('missões das regiões novas: colar, lâmpadas e o sino', () => {
  const { store, session, pick, give } = setUp();
  store.update({ metNpcs: Object.values(NpcId) });
  const finish = (npcId, itemId, quantity) => {
    session.talk(npcId);
    pick(/Aceitar/);
    give(itemId, quantity);
    session.talk(npcId);
    pick(/Entregar/);
    session.close();
  };
  finish(NpcId.PINGO, ItemId.SHELL, 5);
  finish(NpcId.BREU, ItemId.GLOW_CAP, 4);
  assert.equal(countItem(store.state.inventory, ItemId.DEW_CRYSTAL), 1);

  assert.equal(resolveQuestStatus(store.state, QuestId.BELL), QuestStatus.LOCKED);
  store.update(learnFacts(store.state, [FactId.SILENT_BELL]));
  session.talk(NpcId.NILO);
  pick(/Aceitar/);
  give(ItemId.BELL_TONGUE, 1);
  store.update(ringBell(store.state).state);
  session.talk(NpcId.NILO);
  pick(/Contar do sino/);
  assert.equal(resolveQuestStatus(store.state, QuestId.BELL), QuestStatus.COMPLETED);
  assert.ok(store.state.exploration.facts.includes(FactId.BELL_VOICE));
});

test('fora do expediente o Bento conversa, avisa quando reabre e não vende', () => {
  const { store, session, panel, pick } = setUp();
  store.update({ metNpcs: [NpcId.BENTO], clock: { day: 1, minutes: atTime(21) } });
  session.talk(NpcId.BENTO);
  pick(/Ver mercadorias/);
  assert.match(panel().text, /abre amanhã às 08:00/);
  assert.equal(panel().options.length, 1);

  store.update({ clock: { day: 2, minutes: atTime(8) } });
  session.talk(NpcId.BENTO);
  pick(/Ver mercadorias/);
  assert.ok(panel().options.some(({ label }) => /Sementes/.test(label)));
});

test('quem já está comprando termina a compra depois do horário', () => {
  const { store, session, panel, pick } = setUp();
  store.update({ metNpcs: [NpcId.BENTO], clock: { day: 1, minutes: atTime(19, 59) } });
  session.talk(NpcId.BENTO);
  pick(/Ver mercadorias/);
  store.update({ clock: { day: 1, minutes: atTime(20, 1) } });
  pick(/Sementes de rabanete/);
  assert.match(panel().text, /Comprado/);
});

test('perguntar pelo dia conta o que o morador está fazendo agora', () => {
  const { store, session, panel, pick } = setUp();
  store.update({ metNpcs: [NpcId.BENTO] });
  session.talk(NpcId.BENTO);
  pick(/E o seu dia/);
  assert.match(panel().text, /Expediente/);
});
