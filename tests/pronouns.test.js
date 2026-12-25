import assert from 'node:assert/strict';
import { test } from 'node:test';
import { composeLine } from '../src/domain/protagonist/composeLine.js';
import {
  Agreement,
  PRONOUN_KINDS,
  PronounKind,
  PronounProblem,
  checkCustomPronouns,
  createPronouns,
  describePronouns,
  isPronouns,
} from '../src/domain/protagonist/pronouns.js';
import { createProtagonist } from '../src/domain/protagonist/protagonist.js';
import { narratorVoice } from '../src/domain/protagonist/voice.js';

const ILE = Object.freeze({
  kind: PronounKind.CUSTOM,
  subject: 'ile',
  possessive: 'dile',
  agreement: Agreement.NEUTRAL,
});
const LINE = '{Ela} chegou, {nome}! A horta é {dela}, e {ela} {foi bem-vinda|foi bem-vindo|teve boas-vindas}.';
const say = (pronouns) =>
  composeLine(LINE, narratorVoice(createProtagonist({ name: 'Ari', pronouns })));

test('sem escolha, os pronomes ficam não informados', () => {
  assert.deepEqual(createProtagonist().pronouns, { kind: PronounKind.UNDISCLOSED });
});

test('cada escolha traz o pronome, o possessivo e a concordância certos', () => {
  const expected = {
    [PronounKind.HE]: 'Ele chegou, Ari! A horta é dele, e ele foi bem-vindo.',
    [PronounKind.SHE]: 'Ela chegou, Ari! A horta é dela, e ela foi bem-vinda.',
    [PronounKind.THEY]: 'Elu chegou, Ari! A horta é delu, e elu teve boas-vindas.',
    [PronounKind.UNDISCLOSED]: 'Ari chegou, Ari! A horta é de Ari, e Ari teve boas-vindas.',
  };
  Object.entries(expected).forEach(([kind, text]) => assert.equal(say(createPronouns(kind)), text));
});

test('os pronomes personalizados usam a concordância escolhida', () => {
  const endings = {
    [Agreement.FEMININE]: 'foi bem-vinda.',
    [Agreement.MASCULINE]: 'foi bem-vindo.',
    [Agreement.NEUTRAL]: 'teve boas-vindas.',
  };
  Object.entries(endings).forEach(([agreement, ending]) =>
    assert.equal(say({ ...ILE, agreement }), `Ile chegou, Ari! A horta é dile, e ile ${ending}`),
  );
});

test('só palavras curtas feitas de letras viram pronome personalizado', () => {
  const problemOf = (words) => checkCustomPronouns({ ...ILE, ...words }).problem ?? null;
  assert.deepEqual(checkCustomPronouns({ ...ILE, subject: ' Íle ' }), {
    ok: true,
    pronouns: { ...ILE, subject: 'íle' },
  });
  assert.equal(problemOf({ subject: '  ' }), PronounProblem.EMPTY);
  assert.equal(problemOf({ possessive: '' }), PronounProblem.EMPTY);
  assert.equal(problemOf({ subject: 'a'.repeat(11) }), PronounProblem.TOO_LONG);
  ['<b>', '{nome}', 'i le', '$&', 'a|b', 'x9', 'a\u202Eb'].forEach((subject) =>
    assert.equal(problemOf({ subject }), PronounProblem.SYMBOLS, subject),
  );
  [null, undefined, 3, {}].forEach((subject) => assert.equal(problemOf({ subject }), PronounProblem.EMPTY));
  assert.equal(checkCustomPronouns({ ...ILE, agreement: 'constructor' }).ok, false);
});

test('só pronomes completos e do catálogo são válidos', () => {
  PRONOUN_KINDS.filter((kind) => kind !== PronounKind.CUSTOM).forEach((kind) => {
    assert.equal(isPronouns(createPronouns(kind)), true);
    assert.equal(isPronouns({ kind, subject: 'x' }), false);
  });
  assert.equal(isPronouns(ILE), true);
  [
    null,
    'she',
    {},
    { kind: 'constructor' },
    { kind: PronounKind.CUSTOM },
    { ...ILE, subject: '<img>' },
    { ...ILE, subject: 'ILE' },
    { ...ILE, extra: 1 },
  ].forEach((value) => assert.equal(isPronouns(value), false));
});

test('a descrição curta serve para contar a alguém', () => {
  assert.equal(describePronouns(createPronouns(PronounKind.THEY)), 'elu/delu');
  assert.equal(describePronouns(ILE), 'ile/dile');
});

test('o que a pessoa escreve nunca é lido como marca', () => {
  const voice = { ...narratorVoice(createProtagonist()), name: '{ela}', subject: '{nome}' };
  assert.equal(composeLine('{nome} e {ela}', voice), '{ela} e {nome}');
});
