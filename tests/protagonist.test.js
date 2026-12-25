import assert from 'node:assert/strict';
import { test } from 'node:test';
import { GENDERS, Gender } from '../src/domain/protagonist/gender.js';
import { DEFAULT_LOOK, LOOK_OPTIONS } from '../src/domain/protagonist/lookCatalog.js';
import { NameProblem, checkName } from '../src/domain/protagonist/name.js';
import { BOND_TALK } from '../src/domain/lore/bondTalk.js';
import { VILLAGER_LINES } from '../src/domain/lore/villagerLines.js';
import { POINTS } from '../src/domain/points.js';
import { PHYSIQUES, Physique } from '../src/domain/protagonist/physique.js';
import { personalize } from '../src/domain/protagonist/personalize.js';
import {
  DEFAULT_NAME,
  createProtagonist,
  isProtagonist,
} from '../src/domain/protagonist/protagonist.js';

const nameOf = (text) => checkName(text).name ?? checkName(text).problem;

test('sem escolhas, a protagonista tem nome e aparência padrão', () => {
  assert.deepEqual(createProtagonist(), {
    name: DEFAULT_NAME,
    physique: Physique.TYPE_A,
    gender: Gender.UNDISCLOSED,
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
  const { name, physique, gender, look } = createProtagonist();
  Object.entries(LOOK_OPTIONS).forEach(([part, options]) => {
    assert.ok(options.includes(DEFAULT_LOOK[part]), part);
    options.forEach((option) =>
      assert.equal(isProtagonist({ name, physique, gender, look: { ...look, [part]: option } }), true),
    );
    ['neon', 'constructor', null, 3].forEach((option) =>
      assert.equal(isProtagonist({ name, physique, gender, look: { ...look, [part]: option } }), false),
    );
    const { [part]: _, ...incomplete } = look;
    assert.equal(isProtagonist({ name, physique, gender, look: incomplete }), false);
  });
  assert.equal(isProtagonist({ name, physique, gender, look: { ...look, speed: 9 } }), false);
  assert.equal(isProtagonist({ name: ' Flora', physique, gender, look }), false);
  assert.equal(isProtagonist({ name: '<img>', physique, gender, look }), false);
  [null, [], 'Flora', { name, physique, gender }, { physique, gender, look }].forEach((value) => assert.equal(isProtagonist(value), false));
});

test('as falas usam o nome e reparam na folhinha', () => {
  const text = 'Oi, {nome}! {folhinha?Que broto lindo!|Que cabelo lindo!} Até, {nome}.';
  const flora = createProtagonist({ name: 'Flora' });
  const bare = { ...flora, look: { ...flora.look, headwear: 'none' } };
  assert.equal(personalize(text, flora), 'Oi, Flora! Que broto lindo! Até, Flora.');
  assert.equal(personalize(text, bare), 'Oi, Flora! Que cabelo lindo! Até, Flora.');
  assert.equal(personalize('Sem marcas.', flora), 'Sem marcas.');
});

test('toda identidade combina com qualquer tipo físico e aparência, e só as do catálogo valem', () => {
  const { name, look } = createProtagonist();
  Object.entries(LOOK_OPTIONS).forEach(([part, options]) =>
    options.forEach((option) =>
      GENDERS.forEach((gender) =>
        PHYSIQUES.forEach((physique) =>
          assert.equal(
            isProtagonist({ name, physique, gender, look: { ...look, [part]: option } }),
            true,
          ),
        ),
      ),
    ),
  );
  [undefined, null, '', 'neutral', 'constructor', 1].forEach((unknown) => {
    const valid = createProtagonist();
    assert.equal(isProtagonist({ ...valid, gender: unknown }), false);
    assert.equal(isProtagonist({ ...valid, physique: unknown }), false);
  });
  assert.equal(isProtagonist({ ...createProtagonist(), physique: Gender.NON_BINARY }), false);
});

test('as falas concordam com o gênero escolhido', () => {
  const text = '{Bem-vinda|Bem-vindo|Boas-vindas}, {nome}! {folhinha?Broto|Cabelo} {lindo|lindo|não é?}';
  const greet = (gender) => personalize(text, createProtagonist({ name: 'Ari', gender }));
  assert.equal(greet(Gender.WOMAN), 'Bem-vinda, Ari! Broto lindo');
  assert.equal(greet(Gender.MAN), 'Bem-vindo, Ari! Broto lindo');
  [Gender.NON_BINARY, Gender.UNDISCLOSED].forEach((gender) =>
    assert.equal(greet(gender), 'Boas-vindas, Ari! Broto não é?'),
  );
});

const collectTexts = (value) => {
  if (typeof value === 'string') return [value];
  return typeof value === 'object' && value !== null ? Object.values(value).flatMap(collectTexts) : [];
};

test('nenhuma marca sobra nas falas, com ou sem folhinha', () => {
  const flora = createProtagonist({ name: 'Flora' });
  const bare = { ...flora, look: { ...flora.look, headwear: 'none' } };
  const everyone = GENDERS.flatMap((gender) => [{ ...flora, gender }, { ...bare, gender }]);
  const texts = collectTexts([BOND_TALK, VILLAGER_LINES, POINTS]);
  assert.ok(texts.filter((text) => text.includes('{nome}')).length >= 10);
  texts.forEach((text) =>
    everyone.forEach((protagonist) => assert.doesNotMatch(personalize(text, protagonist), /[{}]/)),
  );
  texts
    .filter((text) => /folhinha/.test(personalize(text, bare)))
    .forEach((text) => assert.doesNotMatch(text, /sua folhinha|mesma folhinha|folhinha no seu/i));
});
