import assert from 'node:assert/strict';
import { test } from 'node:test';
import {
  Topic,
  confide,
  listUntold,
  meet,
  reviseProtagonist,
  villagerVoice,
  whatIsKnownBy,
} from '../src/domain/acquaintance.js';
import { createGameState } from '../src/domain/gameState.js';
import { resolveKarma, resolveReputation } from '../src/domain/bondLevels.js';
import { NpcId } from '../src/domain/npcs.js';
import { composeLine } from '../src/domain/protagonist/composeLine.js';
import { GENDERS, Gender } from '../src/domain/protagonist/gender.js';
import { PHYSIQUES } from '../src/domain/protagonist/physique.js';
import { Agreement, PRONOUN_KINDS, PronounKind, createPronouns } from '../src/domain/protagonist/pronouns.js';
import { createProtagonist } from '../src/domain/protagonist/protagonist.js';

const { AMORA, CORA, TICO } = NpcId;
const ILE = { kind: PronounKind.CUSTOM, subject: 'ile', possessive: 'dile', agreement: Agreement.MASCULINE };
const pronounsOf = (kind) => (kind === PronounKind.CUSTOM ? ILE : createPronouns(kind));
const playing = (details = {}) =>
  createGameState({
    protagonist: createProtagonist({
      name: 'Ari',
      gender: Gender.WOMAN,
      pronouns: createPronouns(PronounKind.SHE),
      ...details,
    }),
  });
const LINE = '{ela}, {dela}, {querida|querido|meu bem}';
const hear = (state, npcId) => composeLine(LINE, villagerVoice(state, npcId));

test('quem ainda não conhece a pessoa não sabe nem o nome', () => {
  assert.deepEqual(whatIsKnownBy(playing(), AMORA), { name: null, pronouns: null, gender: null });
  assert.doesNotMatch(hear(playing(), AMORA), /Ari|\bela\b|dela|querida/);
});

test('apresentar-se só com o nome não revela os pronomes nem a identidade', () => {
  const state = meet(playing(), AMORA);
  assert.deepEqual(whatIsKnownBy(state, AMORA), { name: 'Ari', pronouns: null, gender: null });
  assert.equal(hear(state, AMORA), 'Ari, de Ari, meu bem');
  assert.equal(meet(state, AMORA), state);
});

test('cada morador só sabe o que foi contado a ele', () => {
  const state = meet(meet(playing(), AMORA, [Topic.PRONOUNS]), CORA);
  assert.equal(hear(state, AMORA), 'ela, dela, querida');
  assert.equal(hear(state, CORA), 'Ari, de Ari, meu bem');
  assert.equal(whatIsKnownBy(state, AMORA).gender, null);
  assert.deepEqual(whatIsKnownBy(state, TICO), { name: null, pronouns: null, gender: null });

  const closer = confide(state, CORA, Topic.GENDER);
  assert.equal(whatIsKnownBy(closer, CORA).gender, Gender.WOMAN);
  assert.equal(whatIsKnownBy(closer, AMORA).gender, null);
  assert.equal(hear(closer, CORA), 'Ari, de Ari, meu bem');
});

test('só dá para contar o que foi informado, uma vez, a quem já se conhece', () => {
  const state = meet(playing(), AMORA);
  assert.deepEqual(listUntold(playing(), AMORA), []);
  assert.deepEqual(listUntold(state, AMORA), [Topic.PRONOUNS, Topic.GENDER]);
  assert.equal(confide(playing(), AMORA, Topic.PRONOUNS).confidences[AMORA], undefined);
  assert.equal(confide(state, AMORA, 'constructor'), state);
  const told = confide(state, AMORA, Topic.PRONOUNS);
  assert.deepEqual(listUntold(told, AMORA), [Topic.GENDER]);
  assert.equal(confide(told, AMORA, Topic.PRONOUNS), told);

  const reserved = meet(playing({ pronouns: undefined, gender: undefined }), AMORA, [Topic.PRONOUNS]);
  assert.deepEqual(listUntold(reserved, AMORA), []);
  assert.deepEqual(reserved.confidences, {});
});

test('mudar nome ou pronomes chega a quem já sabia, e só a eles', () => {
  const state = meet(meet(playing(), AMORA, [Topic.PRONOUNS]), CORA);
  const revised = reviseProtagonist(state, {
    ...state.protagonist,
    name: 'Lua',
    pronouns: createPronouns(PronounKind.THEY),
  });
  assert.equal(hear(revised, AMORA), 'elu, delu, meu bem');
  assert.equal(hear(revised, CORA), 'Lua, de Lua, meu bem');
  const { protagonist, ...before } = state;
  const { protagonist: _, ...after } = revised;
  assert.deepEqual(after, before);
});

test('deixar de informar recolhe a informação, e voltar a informar não conta a ninguém', () => {
  const state = confide(meet(playing(), AMORA, [Topic.PRONOUNS]), AMORA, Topic.GENDER);
  const reserved = reviseProtagonist(state, {
    ...state.protagonist,
    pronouns: createPronouns(PronounKind.UNDISCLOSED),
  });
  assert.equal(hear(reserved, AMORA), 'Ari, de Ari, meu bem');
  assert.deepEqual(reserved.confidences, { [AMORA]: [Topic.GENDER] });
  const again = reviseProtagonist(reserved, state.protagonist);
  assert.equal(whatIsKnownBy(again, AMORA).pronouns, null);
  assert.deepEqual(listUntold(again, AMORA), [Topic.PRONOUNS]);
});

test('uma personagem inválida nunca substitui a atual', () => {
  const state = playing();
  assert.equal(reviseProtagonist(state, { ...state.protagonist, name: '<b>' }), state);
  assert.equal(reviseProtagonist(state, null), state);
});

test('em toda combinação, os pronomes não vêm do corpo nem da identidade, e nada mais muda', () => {
  const standard = createGameState();
  PRONOUN_KINDS.forEach((kind) => {
    const voices = PHYSIQUES.flatMap((physique) =>
      GENDERS.map((gender) => {
        const fresh = playing({ physique, gender, pronouns: pronounsOf(kind) });
        const told = confide(meet(fresh, AMORA, [Topic.PRONOUNS]), AMORA, Topic.GENDER);
        const { protagonist, metNpcs, confidences, ...world } = told;
        const { protagonist: _, metNpcs: __, confidences: ___, ...expected } = standard;
        assert.deepEqual(world, expected);
        assert.deepEqual(
          [resolveKarma(told, AMORA), resolveReputation(told, AMORA)],
          [resolveKarma(standard, AMORA), resolveReputation(standard, AMORA)],
        );
        assert.equal(hear(meet(fresh, CORA), CORA), 'Ari, de Ari, meu bem');
        return hear(told, AMORA);
      }),
    );
    assert.equal(new Set(voices).size, 1, kind);
  });
});
