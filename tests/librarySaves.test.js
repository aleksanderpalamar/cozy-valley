import assert from 'node:assert/strict';
import { test } from 'node:test';
import { hasLearned } from '../src/domain/library/learning.js';
import { BookId, LessonId } from '../src/domain/library/libraryIds.js';
import { createGameState } from '../src/domain/gameState.js';
import { createSaveCodec } from '../src/saves/saveCodec.js';
import { captureSaveData, restoreGameState } from '../src/saves/saveData.js';
import { findSaveIssues, isValidSaveData } from '../src/saves/saveSchema.js';
import { createSaveVault } from '../src/saves/saveVault.js';
import { LESSONS_BEFORE_THE_LIBRARY, readBook, readUntilLastPage } from './support/learned.js';
import { createAdvancedState, createMemoryDatabase } from './support/saveFixtures.js';
import { withOldCharacter } from './support/oldCharacter.js';

const copy = (value) => JSON.parse(JSON.stringify(value));
const reader = () => readUntilLastPage(readBook(createGameState(), BookId.FISHING), BookId.TIME, 'where-the-day-goes');

test('livros, posição e conhecimentos voltam iguais ao recarregar', () => {
  const state = reader();
  const data = copy(captureSaveData(state));
  assert.deepEqual(findSaveIssues(data), []);
  assert.deepEqual(restoreGameState(data).library, state.library);
});

test('uma partida antiga recebe pesca e construção, e o resto fica como estava', () => {
  const { library: _, ...data } = captureSaveData(createAdvancedState());
  const codec = createSaveCodec({ version: 17, migrations: {}, findIssues: () => [] });
  const { ok, save } = createSaveCodec().open(copy(codec.seal({ data: withOldCharacter(data, 17), revision: 6, savedAt: 9 })));
  assert.equal(ok, true);
  const { library, ...kept } = save.data;
  assert.deepEqual(kept, copy(data));
  assert.deepEqual([...library.lessons].sort(), [...LESSONS_BEFORE_THE_LIBRARY].sort());
  assert.equal(hasLearned({ library }, LessonId.MINERALS), false);
  assert.equal(hasLearned({ library }, LessonId.FISH_HABITS), false);
});

test('uma partida nova começa sem conhecimentos práticos', () => {
  assert.deepEqual(createGameState().library, { books: {}, lessons: [], lastBookId: null });
});

test('registros de leitura adulterados são recusados', () => {
  const data = copy(captureSaveData(reader()));
  const { library } = data;
  const book = library.books[BookId.FISHING];
  const withBook = (changes) => ({ ...library, books: { ...library.books, [BookId.FISHING]: { ...book, ...changes } } });
  [
    null,
    { ...library, lessons: ['voar'] },
    { ...library, lessons: ['constructor'] },
    { ...library, lessons: [...library.lessons, library.lessons[0]] },
    { ...library, books: { 'livro-falso': book } },
    { ...library, lastBookId: BookId.VIVALDI },
    withBook({ chapterId: 'x' }),
    withBook({ page: -1 }),
    withBook({ page: 1.5 }),
    withBook({ done: ['x'] }),
    withBook({ done: [book.done[0], book.done[0]] }),
    { ...library, lessons: [] },
    { ...library, lessons: [...library.lessons, LessonId.STORAGE] },
  ].forEach((changed, index) =>
    assert.equal(isValidSaveData({ ...data, library: changed }), false, `caso ${index}`),
  );
});

test('cada slot guarda a própria leitura', async () => {
  const database = createMemoryDatabase();
  const states = [createGameState(), reader(), readBook(createGameState(), BookId.BUILDING)];
  const vaults = states.map((_, slot) => createSaveVault({ storage: database.slot(slot), codec: createSaveCodec() }));
  await Promise.all(vaults.map((vault, slot) => vault.save(captureSaveData(states[slot]))));
  const loaded = await Promise.all(vaults.map((vault) => vault.load()));
  loaded.forEach(({ save }, slot) =>
    assert.deepEqual(restoreGameState(save.data).library, states[slot].library),
  );
});
