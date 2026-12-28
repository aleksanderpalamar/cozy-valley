import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { test } from 'node:test';
import { FAILURE_MESSAGES } from '../src/failureMessages.js';

const SOURCES = new URL('../src/', import.meta.url);
const MUSIC_SCORES = 'music/scores/';
const STIFF_VERBS = /(?<!\p{L})(pus|pôs|punha|punham|puseram)(?!\p{L})/iu;
const REPEATED_WORD = /(?<!\p{L})(\p{L}{2,}) \1(?!\p{L})/iu;
const LOOSE_SPACING = /\p{L} [,.!?;:]|\p{L},\p{L}| {2,}\p{L}/u;
const QUOTED_TEXT = /'([\p{L}\d“…{][^'\n]*? [^'\n]*)'/gu;

const texts = readdirSync(SOURCES, { recursive: true })
  .filter((name) => name.endsWith('.js') && !name.startsWith(MUSIC_SCORES))
  .flatMap((name) =>
    [...readFileSync(new URL(name, SOURCES), 'utf8').matchAll(QUOTED_TEXT)].map(([, text]) => ({ name, text })),
  );

const listMatches = (pattern) => texts.filter(({ text }) => pattern.test(text)).map(({ name, text }) => `${name}: ${text}`);

test('os textos do jogo usam “colocar” no lugar das formas duras de “pôr”', () => {
  assert.ok(texts.length > 1000);
  assert.deepEqual(listMatches(STIFF_VERBS), []);
});

test('nenhum texto repete palavra nem tem espaço fora do lugar', () => {
  assert.deepEqual(listMatches(REPEATED_WORD), []);
  assert.deepEqual(listMatches(LOOSE_SPACING), []);
});

test('toda aspa aberta em um texto é fechada', () => {
  const unbalanced = texts.filter(({ text }) => text.split('“').length !== text.split('”').length);
  assert.deepEqual(unbalanced, []);
});

test('os avisos falam com a pessoa, sem trocar “você” por “eu”', () => {
  Object.values(FAILURE_MESSAGES).forEach((message) =>
    assert.doesNotMatch(message, /(?<!\p{L})(preciso|estou|conheço|colhi|inventário)(?!\p{L})/iu),
  );
});
