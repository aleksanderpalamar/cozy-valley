import assert from 'node:assert/strict';
import { test } from 'node:test';
import { createGameState } from '../src/domain/gameState.js';
import { captureSaveData, restoreGameState } from '../src/saves/saveData.js';
import { SaveProblem, createSaveCodec } from '../src/saves/saveCodec.js';
import { createAdvancedState } from './support/saveFixtures.js';

const codec = createSaveCodec();
const seal = (state = createAdvancedState()) =>
  codec.seal({ data: captureSaveData(state), revision: 7, savedAt: 1000 });
const viaJson = (value) => JSON.parse(JSON.stringify(value));

test('a partida inteira sobrevive à ida e volta pelo formato de save', () => {
  const state = createAdvancedState();
  const opened = codec.open(viaJson(seal(state)));

  assert.equal(opened.ok, true);
  assert.equal(opened.save.revision, 7);
  assert.deepEqual(restoreGameState(opened.save.data), state);
});

test('uma partida nova também é um save válido', () => {
  const opened = codec.open(seal(createGameState()));
  assert.deepEqual(restoreGameState(opened.save.data), createGameState());
});

test('os preços vêm do jogo, não do save', () => {
  assert.equal('buyPrices' in seal().data, false);
  assert.equal(seal().data.balance, 145);
});

test('distingue save ausente, adulterado, irreconhecível e de versão mais nova', () => {
  const tampered = viaJson(seal());
  tampered.data.balance = 9999;
  const redated = { ...seal(), revision: 8 };

  assert.equal(codec.open(null).problem, SaveProblem.ABSENT);
  assert.equal(codec.open(undefined).problem, SaveProblem.ABSENT);
  assert.equal(codec.open(tampered).problem, SaveProblem.CORRUPTED);
  assert.equal(codec.open(redated).problem, SaveProblem.CORRUPTED);
  for (const raw of ['texto', 4, [], {}, { ...seal(), format: 'outro' }, { ...seal(), version: 0 }]) {
    assert.equal(codec.open(raw).problem, SaveProblem.CORRUPTED);
  }
  assert.equal(codec.open({ ...seal(), version: 999 }).problem, SaveProblem.UNSUPPORTED);
});

const rejects = (name, change) =>
  test(`recusa conteúdo inválido mesmo com assinatura correta: ${name}`, () => {
    const data = { ...captureSaveData(createAdvancedState()), ...change };
    const raw = codec.seal({ data, revision: 1, savedAt: 1 });
    assert.equal(codec.open(viaJson(raw)).problem, SaveProblem.CORRUPTED);
  });

rejects('moedas negativas', { balance: -1 });
rejects('moedas fracionadas', { balance: 1.5 });
rejects('inventário curto', { inventory: [] });
rejects('item desconhecido', { inventory: [{ itemId: 'x', quantity: 1 }, ...Array(8).fill(null)] });
rejects('pilha acima do limite', {
  inventory: [{ itemId: 'hoe', quantity: 100 }, ...Array(8).fill(null)],
});
rejects('espaço selecionado inexistente', { selectedSlot: 9 });
rejects('planta desconhecida', {
  plots: [{ column: 1, row: 1, moistureMs: 0, crop: { cropId: 'x', growthMs: 0 } }],
});
rejects('umidade inválida', { plots: [{ column: 1, row: 1, moistureMs: null, crop: null }] });
rejects('canteiro repetido', {
  plots: [
    { column: 1, row: 1, moistureMs: 0, crop: null },
    { column: 1, row: 1, moistureMs: 0, crop: null },
  ],
});
rejects('missão desconhecida', { quests: { x: 'active' } });
rejects('estado de missão desconhecido', { quests: { soup: 'x' } });
rejects('morador desconhecido', { metNpcs: ['x'] });
rejects('região desconhecida', {
  location: { regionId: 'x', column: 1, row: 1, facing: 'up' },
});
rejects('posição inválida', {
  location: { regionId: 'farm', column: null, row: 1, facing: 'up' },
});
rejects('rotina inválida', { routines: { tico: { x: 1 } } });

test('uma rotina que não cabe mais na rota recomeça, sem invalidar o save', () => {
  const data = captureSaveData(createAdvancedState());
  const routines = { tico: { ...data.routines.tico, stopIndex: 9999 } };
  const opened = codec.open(codec.seal({ data: { ...data, routines }, revision: 1, savedAt: 1 }));

  assert.equal(opened.ok, true);
  assert.deepEqual(restoreGameState(opened.save.data).routines, {});
});
