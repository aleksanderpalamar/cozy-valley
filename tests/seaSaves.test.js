import assert from 'node:assert/strict';
import { test } from 'node:test';
import { RegionId } from '../src/domain/regions.js';
import { SpeciesId } from '../src/domain/sea/speciesIds.js';
import { createSea } from '../src/domain/sea/seaState.js';
import { createSaveCodec } from '../src/saves/saveCodec.js';
import { captureSaveData, restoreGameState } from '../src/saves/saveData.js';
import { SAVE_MIGRATIONS, SAVE_VERSION } from '../src/saves/saveMigrations.js';
import { isValidSaveData } from '../src/saves/saveSchema.js';
import { createAdvancedState } from './support/saveFixtures.js';
import { fullDiver, placedAt } from './support/seaScenario.js';

const viaJson = (value) => JSON.parse(JSON.stringify(value));
const codec = createSaveCodec();
const sealed = (data) => viaJson(codec.seal({ data, revision: 3, savedAt: 1000 }));

test('um save de antes do mar ganha o mar vazio e não perde nada', () => {
  assert.ok(SAVE_VERSION >= 31);
  const { sea, ...old } = viaJson(captureSaveData(createAdvancedState()));
  const moved = SAVE_MIGRATIONS[30](old);
  assert.deepEqual(moved.sea, createSea());
  assert.deepEqual({ ...moved, sea }, { ...old, sea });
  assert.equal('sea' in old, false);
  assert.equal(isValidSaveData(moved), true);
});

test('aprendizado, equipamento e descobertas sobrevivem ao arquivo exportado', () => {
  const state = fullDiver();
  const diver = { ...state, sea: { ...state.sea, sightings: [SpeciesId.OCTOPUS, SpeciesId.SEAGRASS] } };
  const opened = codec.open(sealed(captureSaveData(diver)));
  assert.equal(opened.ok, true);
  const restored = restoreGameState(opened.save.data);
  assert.deepEqual(restored.sea, diver.sea);
  assert.deepEqual(restored.inventory, diver.inventory);
  assert.deepEqual(restored.library.lessons, diver.library.lessons);
});

test('salvar no fundo e abrir de novo deixa a pessoa em segurança, com os mesmos itens', () => {
  const boat = { column: 135, row: 45, facing: 'left' };
  [[null, RegionId.BEACH], [boat, RegionId.OPEN_SEA]].forEach(([place, regionId]) => {
    const under = placedAt(fullDiver(), RegionId.SEA_BLUE, 30, 14, { boat: place, tank: 0.2, source: 'tank' });
    const data = captureSaveData(under);
    assert.equal(isValidSaveData(viaJson(data)), true);
    const restored = restoreGameState(codec.open(sealed(data)).save.data);
    assert.equal(restored.location.regionId, regionId);
    assert.deepEqual(restored.inventory, under.inventory);
    assert.deepEqual(restoreGameState(viaJson(captureSaveData(restored))), restored);
  });
});

test('valores impossíveis do mar são recusados', () => {
  const data = viaJson(captureSaveData(createAdvancedState()));
  const { sea } = data;
  [
    { breath: 1.2 }, { breath: -0.1 }, { tank: null }, { source: 'toString' }, { isAboard: 'sim' },
    { boat: {} }, { boat: { column: 1, row: null, facing: 'left' } }, { boat: { column: 1, row: 2, facing: 'x' } },
    { sightings: ['sereia'] }, { sightings: [SpeciesId.OCTOPUS, SpeciesId.OCTOPUS] }, { sightings: null },
  ].forEach((changes) =>
    assert.equal(isValidSaveData({ ...data, sea: { ...sea, ...changes } }), false, JSON.stringify(changes)),
  );
});
