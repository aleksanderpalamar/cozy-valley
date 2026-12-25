import assert from 'node:assert/strict';
import { test } from 'node:test';
import { findGatherSpots } from '../src/domain/gathering.js';
import { createGameState } from '../src/domain/gameState.js';
import { FactId } from '../src/domain/lore/facts.js';
import { PointId } from '../src/domain/points.js';
import { RegionId, createRegionMap } from '../src/domain/regions.js';
import { NpcId } from '../src/domain/npcs.js';
import { resumeNpc } from '../src/domain/npcDay.js';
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
    assert.equal(codec.open(viaJson(raw)).problem, SaveProblem.INCONSISTENT);
  });

rejects('moedas negativas', { balance: -1 });
rejects('moedas fracionadas', { balance: 1.5 });
rejects('inventário curto', { inventory: [] });
rejects('item desconhecido', { inventory: [{ itemId: 'x', quantity: 1 }, ...Array(23).fill(null)] });
rejects('pilha acima do limite', {
  inventory: [{ itemId: 'hoe', quantity: 100 }, ...Array(23).fill(null)],
});
rejects('espaço selecionado inexistente', { selectedSlot: 12 });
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

const exploring = (changes) => ({
  exploration: { visited: [], inspected: [], facts: [], gathered: {}, ...changes },
});
rejects('exploração ausente', { exploration: null });
rejects('região visitada desconhecida', exploring({ visited: ['x'] }));
rejects('ponto examinado desconhecido', exploring({ inspected: ['x'] }));
rejects('fato desconhecido', exploring({ facts: ['x'] }));
rejects('fato repetido', exploring({ facts: ['lumeiros', 'lumeiros'] }));
rejects('tempo de coleta inválido', exploring({ gathered: { 'beach:1,1': -1 } }));

test('descobertas e coletas sobrevivem; um lugar de coleta que não existe mais é esquecido', () => {
  const [spot] = findGatherSpots(RegionId.BEACH, createRegionMap(RegionId.BEACH).map);
  const exploration = {
    visited: [RegionId.BEACH],
    inspected: [PointId.BEACH_BOTTLE],
    facts: [FactId.BOTTLE_LETTER],
    gathered: { [spot.spotId]: 1234.5 },
  };
  const state = { ...createAdvancedState(), exploration };
  assert.deepEqual(restoreGameState(codec.open(viaJson(seal(state))).save.data), state);

  const gathered = { ...exploration.gathered, 'beach:0,0': 10 };
  const outdated = { ...state, exploration: { ...exploration, gathered } };
  const restored = restoreGameState(codec.open(viaJson(seal(outdated))).save.data);
  assert.deepEqual(restored.exploration, exploration);
});

test('uma rotina que não cabe mais na rota recomeça, sem invalidar o save', () => {
  const data = captureSaveData(createAdvancedState());
  const routines = { tico: { ...data.routines.tico, stopIndex: 9999 } };
  const opened = codec.open(codec.seal({ data: { ...data, routines }, revision: 1, savedAt: 1 }));

  assert.equal(opened.ok, true);
  const { routines: restored, clock } = restoreGameState(opened.save.data);
  assert.equal(resumeNpc(NpcId.TICO, restored.tico, clock).stopIndex, 0);
});

const housed = () => ({
  land: { cleared: { 'farm:18,13': null, 'cave:0,0': 5 } },
  homestead: {
    lastId: 3,
    buildings: [
      {
        buildingId: 'b1',
        kind: 'shed',
        column: 22,
        row: 26,
        storage: [{ itemId: 'wood', quantity: 40 }, ...Array(23).fill(null)],
        feed: 0,
      },
      { buildingId: 'b2', kind: 'coop', column: 30, row: 26, storage: [], feed: 5 },
    ],
    animals: [
      { animalId: 'a3', speciesId: 'hen', name: 'Pipoca', homeId: 'b2', fedMs: 12.5, hasProduct: false },
    ],
  },
});

test('árvores derrubadas, construções, baús e animais sobrevivem ao salvar e abrir', () => {
  const location = { regionId: 'coop', buildingId: 'b2', column: 5, row: 6, facing: 'up' };
  const state = { ...createAdvancedState(), ...housed(), location };
  const opened = codec.open(viaJson(codec.seal({ data: captureSaveData(state), revision: 1, savedAt: 1 })));
  const restored = restoreGameState(opened.save.data);
  assert.deepEqual(restored.homestead, housed().homestead);
  assert.deepEqual(restored.land, { cleared: { 'farm:18,13': null } });
  assert.deepEqual(restored.location, location);
});

test('quem salvou dentro de uma construção que não existe volta para a fazenda', () => {
  const location = { regionId: 'coop', buildingId: 'b9', column: 5, row: 6, facing: 'up' };
  const data = captureSaveData({ ...createAdvancedState(), ...housed(), location });
  assert.equal(restoreGameState(data).location, null);
});

const withHomestead = (change) => {
  const { homestead } = housed();
  return { homestead: { ...homestead, ...change(homestead) } };
};
rejects('terreno ausente', { land: null });
rejects('tempo de crescimento inválido', { land: { cleared: { 'farm:18,13': -1 } } });
rejects('construção desconhecida', withHomestead(({ buildings }) => ({ buildings: [{ ...buildings[0], kind: 'x' }] })));
rejects('construções sobrepostas', withHomestead(({ buildings }) => ({
  buildings: [buildings[0], { ...buildings[1], column: 23 }],
})));
rejects('baú com tamanho errado', withHomestead(({ buildings }) => ({
  buildings: [{ ...buildings[0], storage: [] }, buildings[1]],
})));
rejects('animal sem casa', withHomestead(({ animals }) => ({ animals: [{ ...animals[0], homeId: 'b1' }] })));
rejects('comedouro acima do limite', withHomestead(({ buildings }) => ({
  buildings: [buildings[0], { ...buildings[1], feed: 99 }],
})));
