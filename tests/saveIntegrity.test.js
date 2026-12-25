import assert from 'node:assert/strict';
import { test } from 'node:test';
import { advanceClimate } from '../src/domain/climate/climate.js';
import { createGameState } from '../src/domain/gameState.js';
import { captureSaveData, restoreGameState } from '../src/saves/saveData.js';
import { SaveProblem, createSaveCodec } from '../src/saves/saveCodec.js';
import { SAVE_SECTIONS, findSaveIssues } from '../src/saves/saveSchema.js';
import { createAdvancedState, withMigratedDefaults } from './support/saveFixtures.js';

const codec = createSaveCodec();
const oldCodec = createSaveCodec({ version: 8, migrations: {}, findIssues: () => [] });
const dataWith = (changes = {}) => ({ ...captureSaveData(createAdvancedState()), ...changes });
const issuesWith = (changes) => findSaveIssues(dataWith(changes));
const sealed = () => codec.seal({ data: dataWith(), revision: 3, savedAt: 1000 });
const viaJson = (value) => JSON.parse(JSON.stringify(value));

test('partidas nova e avançada não têm nenhum problema', () => {
  assert.deepEqual(findSaveIssues(captureSaveData(createGameState())), []);
  assert.deepEqual(issuesWith(), []);
});

test('uma edição casual em qualquer campo é percebida', () => {
  const edits = [
    (save) => (save.data.balance = 999),
    (save) => (save.data.inventory[0].quantity = 2),
    (save) => (save.data.quests.lantern = 'completed'),
    (save) => (save.savedAt = 5),
    (save) => (save.revision = 9),
    (save) => delete save.data.needs,
  ];
  edits.forEach((edit) => {
    const save = viaJson(sealed());
    edit(save);
    assert.equal(codec.open(save).problem, SaveProblem.CORRUPTED, edit.toString());
  });
});

test('mudar só a ordem das chaves não invalida o save', () => {
  const save = sealed();
  const data = Object.fromEntries(Object.entries(save.data).reverse());
  assert.equal(codec.open({ ...save, data }).ok, true);
});

test('envelope com revisão, data ou conteúdo impossível é recusado sem erro', () => {
  const changes = [
    { revision: -1 },
    { revision: '1' },
    { savedAt: NaN },
    { savedAt: 1e300 },
    { savedAt: null },
    { data: null },
    { data: new Map() },
    { checksum: undefined },
  ];
  changes.forEach((change) =>
    assert.equal(codec.open({ ...sealed(), ...change }).problem, SaveProblem.CORRUPTED),
  );
});

test('um save da versão anterior, com a soma antiga, abre inteiro', () => {
  const save = viaJson(oldCodec.seal({ data: dataWith(), revision: 5, savedAt: 10 }));
  const opened = codec.open(save);
  assert.equal(opened.ok, true);
  assert.deepEqual(restoreGameState(opened.save.data), withMigratedDefaults(createAdvancedState()));
  save.data.balance += 1;
  assert.equal(codec.open(save).problem, SaveProblem.CORRUPTED);
});

test('morador repetido por versões antigas é corrigido na migração, não recusado', () => {
  const data = dataWith({ metNpcs: ['amora', 'tico', 'amora'] });
  const opened = codec.open(oldCodec.seal({ data, revision: 1, savedAt: 1 }));
  assert.deepEqual(opened.save.data.metNpcs, ['amora', 'tico']);
  assert.deepEqual(findSaveIssues(data), ['metNpcs']);
});

const describeSeasonFrauds = () => {
  const { climate } = createAdvancedState();
  const blocks = climate.today.blocks;
  return [
    [{ calendar: null }, 'calendar'],
    [{ calendar: { firstDay: 0 } }, 'calendar'],
    [{ calendar: { firstDay: 4 } }, 'seasons'],
    [{ climate: { ...climate, seed: -1 } }, 'climate'],
    [{ climate: { ...climate, seed: 2 ** 32 } }, 'climate'],
    [{ climate: { ...climate, today: { day: 3, blocks: blocks.slice(1) } } }, 'climate'],
    [{ climate: { ...climate, today: { day: 3, blocks: blocks.with(0, { weather: 'lava', intensity: 1 }) } } }, 'climate'],
    [{ climate: { ...climate, today: { day: 3, blocks: blocks.with(0, { weather: 'rain', intensity: 9 }) } } }, 'climate'],
    [{ climate: { ...climate, today: { ...climate.today, day: 2 } } }, 'seasons'],
    [{ climate: { ...climate, tomorrow: { ...climate.tomorrow, day: 9 } } }, 'seasons'],
  ];
};

test('o problema aponta a parte da partida que não combina com o jogo', () => {
  const animal = { animalId: 'a2', speciesId: 'hen', name: 'Broa', homeId: 'b1', fedMs: 0, hasProduct: false };
  const coop = { buildingId: 'b1', kind: 'coop', column: 30, row: 26, storage: [], feed: 0 };
  const homestead = { lastId: 2, buildings: [coop], animals: [animal] };
  assert.deepEqual(issuesWith({ homestead }), []);
  const cases = [
    [{ balance: Infinity }, 'balance'],
    [{ stamina: 101 }, 'stamina'],
    ...describeSeasonFrauds(),
    [{ plots: [{ column: 9999, row: 1, moistureMs: 0, crop: null }] }, 'plots'],
    [{ plots: [{ column: 1, row: 1, moistureMs: 1e9, crop: null }] }, 'plots'],
    [{ homestead: { ...homestead, lastId: 1 } }, 'homestead'],
    [{ homestead: { ...homestead, animals: [{ ...animal, fedMs: 1e9 }] } }, 'homestead'],
    [{ homestead: { ...homestead, buildings: [{ ...coop, buildingId: '<b>' }] } }, 'homestead'],
    [{ homestead: { ...homestead, animals: [animal, animal] } }, 'homestead'],
    [{ quests: { lantern: 'active' } }, 'progress'],
    [{ quests: { table: 'completed' } }, 'progress'],
    [{ story: { heard: { 'amora-sundays': 99 }, choices: {}, moments: [] } }, 'progress'],
    [{ bonds: { answers: {}, days: { amora: 99 }, mended: [] } }, 'progress'],
  ];
  cases.forEach(([changes, issue]) => {
    assert.deepEqual(issuesWith(changes), [issue], JSON.stringify(changes));
    assert.ok(SAVE_SECTIONS.includes(issue));
  });
});

test('riqueza e tempo de jogo legítimos não têm teto', () => {
  const clock = { day: 40_000, minutes: 10 };
  const { calendar, climate: fresh } = createAdvancedState();
  const climate = advanceClimate(fresh, calendar, clock.day);
  assert.deepEqual(issuesWith({ clock, climate, balance: 900_000_000 }), []);
});

test('campos e chaves estranhos não entram na partida nem contaminam o jogo', () => {
  const hostile = JSON.parse('{"__proto__":{"isAdmin":true},"economy":{"balance":1},"update":1}');
  const state = restoreGameState({ ...dataWith(), ...hostile });
  assert.deepEqual(Object.keys(state).sort(), Object.keys(createGameState()).sort());
  assert.equal(state.economy.balance, 145);
  assert.equal({}.isAdmin, undefined);
  const quests = JSON.parse('{"__proto__":"active"}');
  assert.deepEqual(issuesWith({ quests }), ['quests']);
  assert.deepEqual(issuesWith({ quests: { constructor: 'active' } }), ['quests']);
});

test('uma posição fora do mapa volta para a fazenda em vez de perder a partida', () => {
  const location = { regionId: 'village', column: 9e9, row: -4, facing: 'up' };
  assert.deepEqual(issuesWith({ location }), []);
  assert.equal(restoreGameState(dataWith({ location })).location, null);
});
