import assert from 'node:assert/strict';
import { test } from 'node:test';
import { createGameState } from '../src/domain/gameState.js';
import { addItem } from '../src/domain/inventory.js';
import { ItemId } from '../src/domain/items.js';
import { QUESTS, QuestId, QuestStatus, acceptQuest, completeQuest } from '../src/domain/quests.js';
import { createGameStore } from '../src/gameStore.js';
import { JournalPage, JournalSection } from '../src/journal/journalPages.js';
import { createJournalSession } from '../src/journal/journalSession.js';
import { NOTICE_DURATION_MS, createQuestNotice } from '../src/village/questNotice.js';

const open = (state) => {
  const views = [];
  const session = createJournalSession({ store: createGameStore(state), render: (view) => views.push(view) });
  session.open();
  return { session, view: () => views.at(-1) };
};

const withRadishes = (state) => ({ ...state, inventory: addItem(state.inventory, ItemId.RADISH, 3).inventory });
const finishSoup = () => completeQuest(withRadishes(acceptQuest(createGameState(), QuestId.SOUP).state), QuestId.SOUP).state;

test('o diário abre nas missões e não adianta as que ainda não foram aceitas', () => {
  const { view } = open(createGameState());
  assert.equal(view().section, JournalSection.QUESTS);
  assert.deepEqual(view().options, []);
  assert.match(view().text, /Nenhuma missão/);
});

test('missões em andamento e concluídas ficam em grupos separados, com a conta de cada um', () => {
  const state = acceptQuest(finishSoup(), QuestId.NECKLACE).state;
  const { view } = open(state);
  assert.deepEqual(
    view().options.map(({ section, label, detail }) => [section, label, detail]),
    [
      ['Em andamento (1)', 'Um colar para a vovó', 'Pedido de Pingo · Concha: 0/5'],
      ['Concluídas (1)', 'Sopa de rabanete', 'Pedido de Dona Amora · ✔ Concluída'],
    ],
  );
  assert.equal(view().filters, null);
});

test('abrir uma missão mostra o pedido, o que falta e a recompensa', () => {
  const { session, view } = open(acceptQuest(createGameState(), QuestId.SOUP).state);
  session.confirm();
  assert.equal(view().page, JournalPage.QUEST);
  assert.deepEqual(view().blocks.map(({ title }) => title), ['Pedido de Dona Amora', 'O que fazer', 'Recompensa']);
  assert.equal(view().blocks[1].text, 'Rabanete: 0/3');
  assert.match(view().blocks[2].text, /^60 moedas · .+ ×2$/);
  session.confirm();
  assert.equal(view().page, JournalPage.LIST);
});

test('toda missão tem página, em andamento ou concluída, sem marcas de texto sobrando', () => {
  Object.keys(QUESTS).forEach((questId) =>
    [QuestStatus.ACTIVE, QuestStatus.COMPLETED].forEach((status) => {
      const { session, view } = open({ ...createGameState(), quests: { [questId]: status } });
      session.confirm();
      assert.equal(view().title, QUESTS[questId].title);
      view().blocks.forEach(({ text }) => assert.match(text, /^[^{}]+$/));
    }),
  );
});

test('o aviso de missão concluída some depois de 4 segundos', ({ mock }) => {
  mock.timers.enable({ apis: ['setTimeout'] });
  const shown = [];
  const notice = createQuestNotice({ render: (content) => shown.push(content) });
  notice.showCompleted(QuestId.SOUP);
  assert.equal(shown.at(-1).title, 'Sopa de rabanete');
  assert.match(shown.at(-1).reward, /60 moedas/);
  assert.equal(NOTICE_DURATION_MS, 4_000);
  mock.timers.tick(3_999);
  assert.notEqual(shown.at(-1), null);
  mock.timers.tick(1);
  assert.equal(shown.at(-1), null);
});

test('uma segunda missão concluída reinicia a contagem, e missão sem prêmio não mostra recompensa', ({ mock }) => {
  mock.timers.enable({ apis: ['setTimeout'] });
  const shown = [];
  const notice = createQuestNotice({ render: (content) => shown.push(content) });
  notice.showCompleted(QuestId.SOUP);
  mock.timers.tick(3_000);
  notice.showCompleted(QuestId.TABLE);
  mock.timers.tick(3_000);
  assert.equal(shown.at(-1).title, 'Uma mesa para três');
  assert.equal(shown.at(-1).reward, null);
  mock.timers.tick(1_000);
  assert.equal(shown.at(-1), null);
});
