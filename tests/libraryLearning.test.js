import assert from 'node:assert/strict';
import { test } from 'node:test';
import { build, checkCosts, dismantle, moveBuilding } from '../src/domain/construction.js';
import { FailureReason } from '../src/domain/failureReason.js';
import { createGameState } from '../src/domain/gameState.js';
import { addItems } from '../src/domain/inventory.js';
import { ItemId } from '../src/domain/items.js';
import { BOOKS, sourceOf } from '../src/domain/library/books.js';
import { hasLearned } from '../src/domain/library/learning.js';
import { LESSONS, isPractical, lessonForStructure } from '../src/domain/library/lessons.js';
import { BookCategory, BookId, LessonId } from '../src/domain/library/libraryIds.js';
import {
  ReadingStatus,
  bookmarkOf,
  checkChapter,
  finishChapter,
  openChapter,
  statusOf,
  turnPage,
} from '../src/domain/library/reading.js';
import { StructureKind } from '../src/domain/structures.js';
import { captureSaveData } from '../src/saves/saveData.js';
import { farmMap } from './support/homesteadScenario.js';
import { readBook, readChapter, readUntilLastPage } from './support/learned.js';

const FIRST = 'first-cast';
const fresh = () => createGameState();
const openFishing = (state) => openChapter(state, BookId.FISHING, FIRST).state;
const rich = (state) => ({
  ...state,
  inventory: addItems(state.inventory, [
    { itemId: ItemId.PLANK, quantity: 99 },
    { itemId: ItemId.BRICK, quantity: 40 },
    { itemId: ItemId.NAILS, quantity: 20 },
    { itemId: ItemId.ROPE, quantity: 9 },
    { itemId: ItemId.HAMMER, quantity: 1 },
    ...[ItemId.IRON_ORE, ItemId.QUARTZ, ItemId.ROSE_QUARTZ, ItemId.STONE, ItemId.COPPER_ORE, ItemId.IMPERIAL_TOPAZ].map(
      (itemId) => ({ itemId, quantity: 9 }),
    ),
  ]).inventory,
  economy: { ...state.economy, balance: 900 },
});
const site = { map: farmMap, column: 22, row: 26, playerTiles: [{ column: 40, row: 17 }] };

test('o acervo cobre todas as categorias, e cada conhecimento tem um único capítulo de origem', () => {
  const categories = new Set(Object.values(BOOKS).map(({ category }) => category));
  assert.deepEqual([...categories].sort(), Object.values(BookCategory).sort());
  const taught = Object.values(BOOKS).flatMap(({ chapters }) => chapters.map(({ lessonId }) => lessonId));
  assert.deepEqual([...taught].sort(), Object.values(LessonId).sort());
  assert.deepEqual(Object.keys(LESSONS).sort(), Object.values(LessonId).sort());
  assert.deepEqual(Object.keys(BOOKS).sort(), Object.values(BookId).sort());
});

test('toda construção tem um conhecimento, e os requisitos ficam em capítulos anteriores do mesmo livro', () => {
  Object.values(StructureKind).forEach((kind) => assert.notEqual(lessonForStructure(kind), null, kind));
  Object.entries(LESSONS).forEach(([lessonId, { requires }]) =>
    requires.forEach((required) => {
      assert.equal(sourceOf(required).bookId, sourceOf(lessonId).bookId);
      assert.ok(sourceOf(required).number < sourceOf(lessonId).number);
    }),
  );
});

test('abrir e fechar um livro não ensina nada', () => {
  const state = openFishing(fresh());
  assert.deepEqual(state.library.lessons, []);
  assert.equal(statusOf(state, BookId.FISHING), ReadingStatus.READING);
  assert.equal(finishChapter(state, { bookId: BookId.FISHING, chapterId: FIRST }).ok, false);
});

test('não dá para pular páginas nem concluir um capítulo que não está aberto', () => {
  const state = openFishing(fresh());
  const at = (page) => turnPage(state, { bookId: BookId.FISHING, chapterId: FIRST, page });
  assert.equal(at(1).ok, true);
  [0, 2, 5, 99, -1, 0.5, NaN].forEach((page) => assert.equal(at(page).ok, false, String(page)));
  assert.equal(finishChapter(fresh(), { bookId: BookId.FISHING, chapterId: FIRST }).ok, false);
  ['x', '__proto__', undefined].forEach((bookId) =>
    assert.equal(openChapter(state, bookId, FIRST).ok, false),
  );
});

test('a leitura volta à página em que parou e não gasta nada', () => {
  const opened = openFishing(fresh());
  const turned = turnPage(opened, { bookId: BookId.FISHING, chapterId: FIRST, page: 1 }).state;
  assert.deepEqual(bookmarkOf(turned, BookId.FISHING), { chapterId: FIRST, page: 1 });
  assert.equal(openChapter(turned, BookId.FISHING, FIRST).page, 1);
  const { library: _, ...before } = fresh();
  const { library, ...after } = readBook(fresh(), BookId.FISHING);
  assert.deepEqual(after, before);
  assert.equal(library.lastBookId, BookId.FISHING);
});

test('concluir ensina uma vez; reler não duplica e mantém o livro concluído', () => {
  const first = readChapter(fresh(), BookId.FISHING, FIRST);
  assert.deepEqual([first.isNew, first.lessonId], [true, LessonId.FISHING_BASICS]);
  assert.deepEqual(first.state.library.lessons, [LessonId.FISHING_BASICS]);
  const again = readChapter(first.state, BookId.FISHING, FIRST);
  assert.equal(again.isNew, false);
  assert.deepEqual(again.state.library.lessons, [LessonId.FISHING_BASICS]);
  assert.deepEqual(again.state.library.books[BookId.FISHING].done, [FIRST]);

  const read = readBook(fresh(), BookId.FISHING);
  assert.equal(statusOf(read, BookId.FISHING), ReadingStatus.DONE);
  assert.equal(statusOf(openFishing(read), BookId.FISHING), ReadingStatus.DONE);
});

test('os capítulos de construção se abrem em ordem', () => {
  const locked = checkChapter(fresh(), BookId.BUILDING, 'chests');
  assert.deepEqual([locked.reason, locked.lessonId], [FailureReason.NEEDS_LESSON, LessonId.BUILDING_BASICS]);
  const basics = readChapter(fresh(), BookId.BUILDING, 'foundations').state;
  assert.equal(checkChapter(basics, BookId.BUILDING, 'chests').ok, true);
  assert.equal(checkChapter(basics, BookId.BUILDING, 'shed-and-coop').lessonId, LessonId.SIMPLE_STRUCTURES);
});

test('só material não basta: a regra de construção recusa quem não estudou, sem gastar nada', () => {
  const state = rich(fresh());
  Object.values(StructureKind).forEach((kind) => {
    const result = build(state, { ...site, kind });
    assert.equal(result.reason, FailureReason.NEEDS_LESSON, kind);
    assert.equal(result.lessonId, lessonForStructure(kind));
    assert.equal(result.state, undefined);
  });
});

test('cada capítulo libera só os seus projetos, e o martelo e os materiais continuam valendo', () => {
  const basics = readChapter(fresh(), BookId.BUILDING, 'foundations').state;
  const fences = readChapter(basics, BookId.BUILDING, 'fences-and-gates').state;
  const reasonOf = (state, kind) => checkCosts(state, kind).reason;
  assert.equal(reasonOf(rich(basics), StructureKind.FENCE), FailureReason.NEEDS_LESSON);
  assert.equal(checkCosts(rich(fences), StructureKind.FENCE).ok, true);
  assert.equal(checkCosts(rich(fences), StructureKind.GATE).ok, true);
  assert.equal(reasonOf(rich(fences), StructureKind.CHEST), FailureReason.NEEDS_LESSON);
  assert.equal(reasonOf(fences, StructureKind.FENCE), FailureReason.NEEDS_HAMMER);

  const all = readBook(fresh(), BookId.BUILDING);
  Object.values(StructureKind).forEach((kind) =>
    assert.equal(build(rich(all), { ...site, kind }).ok, true, kind),
  );
});

test('uma construção que já existe pode mudar de lugar e ser desmontada sem estudo', () => {
  const built = build(rich(readBook(fresh(), BookId.BUILDING)), { ...site, kind: StructureKind.CHEST });
  const { buildingId } = built.building;
  const { library, inventory } = fresh();
  const forgotten = { ...built.state, library, inventory };
  assert.equal(moveBuilding(forgotten, { ...site, buildingId, column: 24, row: 28 }).ok, true);
  assert.equal(dismantle(forgotten, buildingId).ok, true);
});

test('os livros que não são essenciais nunca impedem uma ação', () => {
  Object.entries(LESSONS).forEach(([lessonId, { structures, practices }]) => {
    if (!isPractical(lessonId)) assert.equal(structures.length + practices.length, 0, lessonId);
  });
  const state = readBook(fresh(), BookId.YARD_MATH);
  assert.equal(hasLearned(state, LessonId.SPACES), true);
});

test('ler até a última página, sem concluir, guarda a posição e ainda não ensina', () => {
  const state = readUntilLastPage(fresh(), BookId.FISHING, FIRST);
  assert.equal(hasLearned(state, LessonId.FISHING_BASICS), false);
  assert.equal(captureSaveData(state).library.books[BookId.FISHING].page, 5);
});
