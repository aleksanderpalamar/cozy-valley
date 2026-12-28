import assert from 'node:assert/strict';
import { test } from 'node:test';
import { DEFAULT_LOOK, LOOK_OPTIONS } from '../src/domain/protagonist/lookCatalog.js';
import { NameProblem, checkName } from '../src/domain/protagonist/name.js';
import { BOND_TALK } from '../src/domain/lore/bondTalk.js';
import { VILLAGER_LINES } from '../src/domain/lore/villagerLines.js';
import { POINTS } from '../src/domain/points.js';
import { PHYSIQUES, Physique } from '../src/domain/protagonist/physique.js';
import { composeLine } from '../src/domain/protagonist/composeLine.js';
import { narratorVoice } from '../src/domain/protagonist/voice.js';
import {
  DEFAULT_NAME,
  createProtagonist,
  isProtagonist,
} from '../src/domain/protagonist/protagonist.js';

const nameOf = (text) => checkName(text).name ?? checkName(text).problem;

test('sem escolhas, a protagonista tem nome e aparência padrão', () => {
  assert.deepEqual(createProtagonist(), {
    name: DEFAULT_NAME,
    physique: Physique.FEMININE,
    look: DEFAULT_LOOK,
  });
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
  const { name, physique, look } = createProtagonist();
  Object.entries(LOOK_OPTIONS).forEach(([part, options]) => {
    assert.ok(options.includes(DEFAULT_LOOK[part]), part);
    options.forEach((option) =>
      assert.equal(isProtagonist({ name, physique, look: { ...look, [part]: option } }), true),
    );
    ['neon', 'constructor', null, 3].forEach((option) =>
      assert.equal(isProtagonist({ name, physique, look: { ...look, [part]: option } }), false),
    );
    const { [part]: _, ...incomplete } = look;
    assert.equal(isProtagonist({ name, physique, look: incomplete }), false);
  });
  assert.equal(isProtagonist({ name, physique, look: { ...look, speed: 9 } }), false);
  assert.equal(isProtagonist({ name: ' Flora', physique, look }), false);
  assert.equal(isProtagonist({ name: '<img>', physique, look }), false);
  [null, [], 'Flora', { name, physique }, { physique, look }].forEach((value) => assert.equal(isProtagonist(value), false));
});

test('as falas usam o nome, sem interpretar o que ele contém', () => {
  const say = (name) => composeLine('Oi, {nome}! Até, {nome}.', narratorVoice({ name }));
  assert.equal(say('Flora'), 'Oi, Flora! Até, Flora.');
  assert.equal(say('$&'), 'Oi, $&! Até, $&.');
  assert.equal(composeLine('Sem marcas.', narratorVoice({ name: 'Flora' })), 'Sem marcas.');
});

test('os dois tipos físicos aceitam qualquer aparência do catálogo', () => {
  const { name, look } = createProtagonist();
  PHYSIQUES.forEach((physique) => assert.equal(isProtagonist({ name, physique, look }), true));
  [undefined, null, '', 'type-a', 'constructor', 1].forEach((physique) =>
    assert.equal(isProtagonist({ name, physique, look }), false),
  );
});

const collectTexts = (value) => {
  if (typeof value === 'string') return [value];
  return typeof value === 'object' && value !== null ? Object.values(value).flatMap(collectTexts) : [];
};

test('nenhuma marca sobra nas falas', () => {
  const texts = collectTexts([BOND_TALK, VILLAGER_LINES, POINTS]);
  assert.ok(texts.filter((text) => text.includes('{nome}')).length >= 10);
  texts.forEach((text) =>
    assert.doesNotMatch(composeLine(text, narratorVoice({ name: 'Flora' })), /[{}]|sua folhinha/i),
  );
});
