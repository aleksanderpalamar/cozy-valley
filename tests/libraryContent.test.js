import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import { test } from 'node:test';
import { createEconomy } from '../src/domain/commerce.js';
import { ItemId } from '../src/domain/items.js';
import { BOOKS } from '../src/domain/library/books.js';
import { BookId, LessonId } from '../src/domain/library/libraryIds.js';
import { STRUCTURES, StructureKind } from '../src/domain/structures.js';
import { drawCover, COVER_SIZE } from '../src/library/art/covers.js';
import { ART_PALETTE } from '../src/library/art/inks.js';
import { SceneId } from '../src/library/art/sceneIds.js';
import { SCENE_SIZE, drawScene } from '../src/library/art/scenes.js';
import { BOOK_TEXTS, CATEGORY_NAMES } from '../src/library/bookCatalog.js';
import { LESSON_CATALOG } from '../src/library/lessonCatalog.js';

const MAX_PAGE_LENGTH = 420;
const MAX_WORDS_PER_SENTENCE = 34;
const chapters = Object.entries(BOOK_TEXTS).flatMap(([bookId, { chapters: texts }]) =>
  Object.entries(texts).map(([chapterId, chapter]) => ({ bookId, chapterId, ...chapter })),
);
const pages = chapters.flatMap(({ bookId, chapterId, pages: list }) =>
  list.map((page, index) => ({ ...page, name: `${bookId}/${chapterId}/${index + 1}` })),
);
const textsOf = ({ text, valley, life, question }) =>
  [text, valley, life, question?.prompt, question?.explanation].filter((entry) => typeof entry === 'string');
const textOf = (bookId) =>
  pages.filter(({ name }) => name.startsWith(`${bookId}/`)).flatMap(textsOf).join('\n');

test('catálogo e textos têm os mesmos livros, capítulos e páginas', () => {
  assert.deepEqual(Object.keys(BOOK_TEXTS).sort(), Object.keys(BOOKS).sort());
  Object.entries(BOOKS).forEach(([bookId, { category, chapters: list }]) => {
    assert.ok(CATEGORY_NAMES[category]);
    assert.ok(BOOK_TEXTS[bookId].title && BOOK_TEXTS[bookId].description);
    assert.deepEqual(
      Object.entries(BOOK_TEXTS[bookId].chapters).map(([id, chapter]) => [id, chapter.pages.length]),
      list.map(({ chapterId, pages: count }) => [chapterId, count]),
    );
  });
  assert.deepEqual(Object.keys(LESSON_CATALOG).sort(), Object.values(LessonId).sort());
});

test('cada página é curta e não deixa valores vazios', () => {
  pages.forEach((page) => {
    assert.ok(page.text.length <= MAX_PAGE_LENGTH, `${page.name}: ${page.text.length}`);
    textsOf(page).forEach((text) => {
      assert.doesNotMatch(text, /undefined|NaN|null|\[object|\{|\}|: \.|\d\.\d/, page.name);
      text.split(/[.!?:\n]+/).forEach((sentence) =>
        assert.ok(sentence.split(/\s+/).length <= MAX_WORDS_PER_SENTENCE, `${page.name}: ${sentence}`),
      );
    });
  });
});

test('cada capítulo tem ao menos uma ilustração, e toda ilustração existe', () => {
  chapters.forEach(({ bookId, chapterId, pages: list }) =>
    assert.ok(list.some(({ scene }) => scene !== null), `${bookId}/${chapterId}`),
  );
  const used = new Set(pages.map(({ scene }) => scene).filter(Boolean));
  assert.deepEqual([...used].sort(), Object.values(SceneId).sort());
});

test('capas e ilustrações são desenhadas só com cores da paleta', () => {
  const inspect = (grid, size, name) => {
    assert.deepEqual([grid.width, grid.height], [size.width, size.height], name);
    grid.cells.forEach((ink) => assert.ok(ink in ART_PALETTE, `${name}: ${ink}`));
  };
  Object.values(SceneId).forEach((sceneId) => inspect(drawScene(sceneId), SCENE_SIZE, sceneId));
  Object.values(BookId).forEach((bookId) => inspect(drawCover(bookId), COVER_SIZE, bookId));
  assert.equal(new Set(Object.values(BookId).map((id) => drawCover(id).cells.join())).size, Object.values(BookId).length);
});

test('as perguntas têm uma resposta certa, alternativas diferentes e explicação', () => {
  const questions = pages.map(({ question }) => question).filter(Boolean);
  assert.ok(questions.length >= 7);
  questions.forEach(({ prompt, answers, correct, explanation }) => {
    assert.equal(new Set(answers).size, answers.length, prompt);
    assert.ok(answers.includes(correct), prompt);
    assert.ok(explanation.includes(correct), prompt);
  });
});

test('receitas, preços e medidas dos livros são os das regras do jogo', () => {
  const manual = textOf(BookId.BUILDING);
  Object.values(StructureKind).forEach((kind) => {
    const { materials, coins } = STRUCTURES[kind];
    materials.forEach(({ quantity }) => assert.match(manual, new RegExp(`\\b${quantity} `)));
    if (coins > 0) assert.match(manual, new RegExp(`${coins} moedas`));
  });
  const { sellPrices } = createEconomy();
  assert.match(textOf(BookId.COIN_MATH), new RegExp(`vendido por ${sellPrices[ItemId.RADISH]}`));
});

test('livros sobre prática separam a regra do vale da vida real', () => {
  [BookId.FISHING, BookId.BUILDING, BookId.SOIL, BookId.ANIMALS, BookId.RESOURCES].forEach((bookId) => {
    const own = pages.filter(({ name }) => name.startsWith(`${bookId}/`));
    assert.ok(own.some(({ valley }) => valley !== null), bookId);
    assert.ok(own.some(({ life }) => life !== null), bookId);
  });
  assert.match(textOf(BookId.RESOURCES), /água tratada, filtrada ou fervida/);
});

test('os livros não adiantam os segredos da história do vale', () => {
  const all = pages.flatMap(textsOf).join('\n');
  assert.doesNotMatch(all, /Vésper|Noite sem Lume|badalo|lumeiros|Ano Seco|combinados|terceiro prato/i);
});

test('os textos não supõem o gênero de quem lê', () => {
  const all = pages.flatMap(textsOf).join('\n');
  assert.doesNotMatch(all, /\bvocê (está|ficou|é) (cansad|pront|preparad|animad|curios)[oa]\b/i);
  assert.doesNotMatch(all, /\b(bem-vind[oa]|querid[oa]|net[oa])\b/i);
});

test('os textos longos ficam fora das regras do jogo', () => {
  const folder = new URL('../src/domain/library/', import.meta.url);
  readdirSync(folder).forEach((name) => {
    const strings = readFileSync(new URL(name, folder), 'utf8').match(/'[^'\n]*'/g) ?? [];
    strings.forEach((text) => assert.ok(text.length < 60, `${name}: ${text}`));
  });
});
