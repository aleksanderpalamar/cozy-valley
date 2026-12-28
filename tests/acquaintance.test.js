import assert from 'node:assert/strict';
import { test } from 'node:test';
import { meet, reviseProtagonist, villagerVoice } from '../src/domain/acquaintance.js';
import { createGameState } from '../src/domain/gameState.js';
import { NpcId } from '../src/domain/npcs.js';
import { composeLine } from '../src/domain/protagonist/composeLine.js';
import { PHYSIQUES } from '../src/domain/protagonist/physique.js';
import { createProtagonist } from '../src/domain/protagonist/protagonist.js';

const { AMORA, CORA } = NpcId;
const playing = (details = {}) =>
  createGameState({ protagonist: createProtagonist({ name: 'Ari', ...details }) });
const hear = (state, npcId) => composeLine('É de {nome}.', villagerVoice(state, npcId));

test('cada morador só usa o nome depois da apresentação', () => {
  const state = meet(playing(), AMORA);
  assert.equal(hear(state, AMORA), 'É de Ari.');
  assert.equal(hear(state, CORA), 'É de essa pessoa.');
  assert.equal(meet(state, AMORA), state);
});

test('a aparência não muda o que os moradores dizem nem o resto da partida', () => {
  const [first, second] = PHYSIQUES.map((physique) => meet(playing({ physique }), AMORA));
  assert.equal(hear(first, AMORA), hear(second, AMORA));
  assert.deepEqual({ ...first, protagonist: null }, { ...second, protagonist: null });
});

test('mudar o nome chega a quem já conhecia, sem mexer no resto', () => {
  const state = meet(playing(), AMORA);
  const revised = reviseProtagonist(state, { ...state.protagonist, name: 'Lua' });
  assert.equal(hear(revised, AMORA), 'É de Lua.');
  assert.deepEqual({ ...revised, protagonist: null }, { ...state, protagonist: null });
});

test('uma personagem inválida nunca substitui a atual', () => {
  const state = playing();
  assert.equal(reviseProtagonist(state, { ...state.protagonist, name: '<b>' }), state);
  assert.equal(reviseProtagonist(state, null), state);
});
