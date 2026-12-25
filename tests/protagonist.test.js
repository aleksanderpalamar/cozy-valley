import assert from 'node:assert/strict';
import { test } from 'node:test';
import { DEFAULT_LOOK, LOOK_OPTIONS } from '../src/domain/protagonist/lookCatalog.js';
import { NameProblem, checkName } from '../src/domain/protagonist/name.js';
import { BOND_TALK } from '../src/domain/lore/bondTalk.js';
import { VILLAGER_LINES } from '../src/domain/lore/villagerLines.js';
import { POINTS } from '../src/domain/points.js';
import { personalize } from '../src/domain/protagonist/personalize.js';
import {
  DEFAULT_NAME,
  createProtagonist,
  isProtagonist,
} from '../src/domain/protagonist/protagonist.js';

const nameOf = (text) => checkName(text).name ?? checkName(text).problem;

test('sem escolhas, a protagonista é a raposinha de sempre', () => {
  assert.deepEqual(createProtagonist(), { name: DEFAULT_NAME, look: DEFAULT_LOOK });
  assert.equal(isProtagonist(createProtagonist()), true);
});

test('o nome aceita acentos, apóstrofo e hífen, e perde os espaços sobrando', () => {
  assert.equal(nameOf('  Maria   Flor '), 'Maria Flor');
  assert.equal(nameOf("Ana-Lú D'Água"), "Ana-Lú D'Água");
  assert.equal(nameOf('Lu\u0301'), 'Lú');
  assert.equal(nameOf('雪'), '雪');
  assert.equal(nameOf('Folha 2'), 'Folha 2');
});

test('nome vazio, comprido ou com símbolos é recusado com o motivo', () => {
  assert.equal(nameOf('   '), NameProblem.EMPTY);
  assert.equal(nameOf('a'.repeat(16)), 'a'.repeat(16));
  assert.equal(nameOf('a'.repeat(17)), NameProblem.TOO_LONG);
  ['<b>oi</b>', '{nome}', '$&', 'a\u202Eb', 'a\u0000b', '"oi"', '-Flor', '🦊'].forEach((text) =>
    assert.equal(nameOf(text), NameProblem.SYMBOLS, text),
  );
  [null, undefined, 7, {}].forEach((value) => assert.equal(checkName(value).ok, false));
});

test('só entram no jogo aparências do catálogo', () => {
  const { name, look } = createProtagonist();
  Object.entries(LOOK_OPTIONS).forEach(([part, options]) => {
    assert.ok(options.includes(DEFAULT_LOOK[part]), part);
    options.forEach((option) =>
      assert.equal(isProtagonist({ name, look: { ...look, [part]: option } }), true),
    );
    ['neon', 'constructor', null, 3].forEach((option) =>
      assert.equal(isProtagonist({ name, look: { ...look, [part]: option } }), false),
    );
    const { [part]: _, ...incomplete } = look;
    assert.equal(isProtagonist({ name, look: incomplete }), false);
  });
  assert.equal(isProtagonist({ name, look: { ...look, speed: 9 } }), false);
  assert.equal(isProtagonist({ name: ' Flora', look }), false);
  assert.equal(isProtagonist({ name: '<img>', look }), false);
  [null, [], 'Flora', { name }, { look }].forEach((value) => assert.equal(isProtagonist(value), false));
});

test('as falas usam o nome e reparam na folhinha', () => {
  const text = 'Oi, {nome}! {folhinha?Que broto lindo!|Que orelhas lindas!} Até, {nome}.';
  const flora = createProtagonist({ name: 'Flora' });
  const bare = { ...flora, look: { ...flora.look, headwear: 'none' } };
  assert.equal(personalize(text, flora), 'Oi, Flora! Que broto lindo! Até, Flora.');
  assert.equal(personalize(text, bare), 'Oi, Flora! Que orelhas lindas! Até, Flora.');
  assert.equal(personalize('Sem marcas.', flora), 'Sem marcas.');
});

const collectTexts = (value) => {
  if (typeof value === 'string') return [value];
  return typeof value === 'object' && value !== null ? Object.values(value).flatMap(collectTexts) : [];
};

test('nenhuma marca sobra nas falas, com ou sem folhinha', () => {
  const flora = createProtagonist({ name: 'Flora' });
  const bare = { ...flora, look: { ...flora.look, headwear: 'none' } };
  const texts = collectTexts([BOND_TALK, VILLAGER_LINES, POINTS]);
  assert.ok(texts.filter((text) => text.includes('{nome}')).length >= 10);
  texts.forEach((text) =>
    [flora, bare].forEach((protagonist) => assert.doesNotMatch(personalize(text, protagonist), /[{}]/)),
  );
  texts
    .filter((text) => /broto/.test(personalize(text, bare)))
    .forEach((text) => assert.doesNotMatch(text, /seu broto|sua cabeça/i));
});
