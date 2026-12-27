import assert from 'node:assert/strict';
import { test } from 'node:test';
import { BagPage, createBagSession } from '../src/bag/bagSession.js';
import { createReadingSession } from '../src/library/readingSession.js';
import { NotebookSection } from '../src/library/notebook.js';
import { OptionRole } from '../src/library/chapterPage.js';
import { ReaderPage } from '../src/library/readerActions.js';
import { describeFailure, describeToolLesson } from '../src/library/lessonGuide.js';
import { BookId, LessonId } from '../src/domain/library/libraryIds.js';
import { hasLearned } from '../src/domain/library/learning.js';
import { PlaceKind, READING_PLACES } from '../src/domain/library/readingPlaces.js';
import { createGameState } from '../src/domain/gameState.js';
import { ItemId } from '../src/domain/items.js';
import { RegionId } from '../src/domain/regions.js';
import { createGameStore } from '../src/gameStore.js';
import { createShopOptions } from '../src/village/shopPanel.js';
import { LESSONS, isPractical } from '../src/domain/library/lessons.js';
import { readBook, withPracticalLessons } from './support/learned.js';

const placeOf = (match) => READING_PLACES.find(match);
const FISHING_SHELF = placeOf(({ label }) => /pesca/.test(label));
const BUILDING_SHELF = placeOf(({ label }) => /construção/.test(label));
const MATH_SHELF = placeOf(({ label }) => /matemática/.test(label));
const INDEX = placeOf(({ placeKind }) => placeKind === PlaceKind.INDEX);
const TABLE = placeOf(({ placeKind }) => placeKind === PlaceKind.TABLE);

const setUp = (place = FISHING_SHELF, state = createGameState()) => {
  const store = createGameStore(state);
  const seen = { views: [], resized: 0 };
  const session = createReadingSession({
    store,
    render: (view) => seen.views.push(view),
    resizeText: () => (seen.resized += 1),
  });
  session.open(place);
  const view = () => seen.views.at(-1);
  const pick = (pattern) => session.choose(view().options.findIndex(({ label }) => pattern.test(label)));
  return { store, session, seen, view, pick };
};

test('da estante ao conhecimento, só com ações explícitas', () => {
  const { store, session, view } = setUp();
  assert.equal(view().page, ReaderPage.SHELF);
  assert.match(view().options[0].detail, /Nunca lido/);
  session.confirm();
  assert.equal(view().page, ReaderPage.BOOK);
  assert.match(view().options[0].detail, /Fundamentos da pesca · não lido/);
  session.confirm();
  assert.deepEqual([view().page, view().number, view().total], [ReaderPage.READING, 1, 6]);
  for (let page = 1; page < 6; page += 1) session.confirm();
  assert.equal(view().number, 6);
  assert.equal(hasLearned(store.state, LessonId.FISHING_BASICS), false);
  assert.match(view().options[view().selected].label, /Concluir/);
  session.confirm();
  assert.equal(view().page, ReaderPage.LEARNED);
  assert.match(view().text, /Você aprendeu os fundamentos da pesca/);
  assert.equal(hasLearned(store.state, LessonId.FISHING_BASICS), true);
});

test('fechar no meio e voltar pela mesa retoma a página', () => {
  const { session, view, pick } = setUp();
  session.confirm();
  session.confirm();
  session.turn(1);
  session.turn(1);
  session.turn(-1);
  session.close();
  assert.equal(session.isOpen(), false);
  session.open(TABLE);
  assert.equal(view().options[0].section, 'Em andamento');
  assert.match(view().options[0].detail, /O primeiro arremesso, página 2/);
  session.confirm();
  pick(/primeiro arremesso/);
  assert.equal(view().number, 2);
});

test('virar a página para fora do capítulo não faz nada', () => {
  const { store, session, view, pick } = setUp();
  session.turn(1);
  session.confirm();
  session.confirm();
  session.turn(-1);
  assert.equal(view().number, 1);
  for (let page = 0; page < 9; page += 1) session.turn(1);
  assert.equal(view().number, 6);
  assert.deepEqual(store.state.library.lessons, []);
  pick(/Sumário/);
  assert.equal(view().page, ReaderPage.BOOK);
});

test('um capítulo que depende de outro diz o que ler antes', () => {
  const { store, view, session, pick } = setUp(BUILDING_SHELF);
  session.confirm();
  const chests = view().options.find(({ label }) => /Guardar bem/.test(label));
  assert.equal(chests.isAvailable, false);
  const before = store.state;
  pick(/Guardar bem/);
  assert.equal(view().isError, true);
  assert.match(view().text, /Manual de quem constrói”, capítulo 1/);
  assert.equal(store.state, before);
});

test('as perguntas são opcionais, aceitam nova tentativa e nunca prendem', () => {
  const { store, session, view, pick } = setUp(MATH_SHELF);
  session.confirm();
  session.confirm();
  session.turn(1);
  const { answers, correct } = view().question;
  const saved = store.state;
  const answer = (value) => session.choose(view().options.findIndex(({ label }) => label === value));
  answer(answers.find((entry) => entry !== correct));
  assert.match(view().feedback, /Ainda não/);
  assert.equal(view().isError, false);
  answer(correct);
  assert.match(view().feedback, /^Isso!/);
  pick(/explicação/);
  assert.equal(view().feedback, view().question.explanation);
  assert.equal(store.state, saved);
  assert.equal(view().options.filter(({ role }) => role === OptionRole.ANSWER).length, 4);
  session.turn(1);
  assert.equal(view().number, 3);
});

test('o fichário mostra o acervo inteiro, por assunto, e o caderno', () => {
  const { view, pick } = setUp(INDEX);
  const books = view().options.filter(({ bookId }) => bookId);
  assert.equal(books.length, Object.values(BookId).length);
  assert.equal(new Set(books.map(({ section }) => section)).size, 11);
  pick(/Caderno/);
  assert.equal(view().page, ReaderPage.NOTEBOOK);
  pick(/Voltar/);
  assert.equal(view().title, INDEX.label);
});

test('todo livro está em alguma estante', () => {
  const shelved = READING_PLACES.filter(({ placeKind }) => placeKind === PlaceKind.SHELF).flatMap(
    (place) => setUp(place).view().options.map(({ bookId }) => bookId),
  );
  assert.deepEqual([...shelved].sort(), Object.values(BookId).sort());
});

test('Q muda o tamanho da letra sem mexer na leitura', () => {
  const { session, seen } = setUp();
  const { length } = seen.views;
  session.nextPage();
  assert.deepEqual([seen.resized, seen.views.length], [1, length]);
});

test('a página Construir mostra o capítulo necessário, e a tentativa explica onde aprender', () => {
  const store = createGameStore(createGameState());
  const views = [];
  const bag = createBagSession({ store, regionId: RegionId.FARM, render: (view) => views.push(view), onBuild: assert.fail });
  bag.open(BagPage.BUILD);
  const fence = views.at(-1).options.findIndex(({ label }) => label === 'Cerca');
  assert.match(views.at(-1).options[fence].detail, /capítulos 1 e 2/);
  bag.choose(fence);
  assert.equal(views.at(-1).isError, true);
  assert.match(views.at(-1).text, /Manual de quem constrói”, capítulos 1 e 2.*09:00 às 18:30/);

  store.update(withPracticalLessons(store.state));
  bag.open(BagPage.BUILD);
  assert.equal(views.at(-1).options[fence].detail, null);
});

test('vara e martelo avisam, na loja e na bancada, qual livro ler antes', () => {
  const state = createGameState();
  assert.match(describeToolLesson(state, ItemId.FISHING_ROD), /A linha e a água”, capítulo 1/);
  assert.equal(describeToolLesson(state, ItemId.AXE), null);
  assert.equal(describeToolLesson(withPracticalLessons(state), ItemId.HAMMER), null);
  const rod = createShopOptions(state).find(({ itemId }) => itemId === ItemId.FISHING_ROD);
  assert.match(rod.detail, /A linha e a água/);
  assert.match(describeFailure(state, { reason: 'needs-lesson', lessonId: LessonId.FISHING_BASICS }), /A linha e a água/);
});

test('o caderno separa o que já se sabe do que ainda dá para estudar', () => {
  const { view, pick } = setUp(INDEX, readBook(createGameState(), BookId.FISHING));
  pick(/Caderno/);
  const labelsIn = (section) =>
    view().options.filter((option) => option.section === section).map(({ label }) => label);
  assert.deepEqual(labelsIn(NotebookSection.LEARNED), ['Fundamentos da pesca', 'Hábitos dos peixes']);
  assert.equal(labelsIn(NotebookSection.AHEAD).length, Object.keys(LESSONS).filter(isPractical).length - 1);
});
