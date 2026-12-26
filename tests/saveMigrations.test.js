import assert from 'node:assert/strict';
import { test } from 'node:test';
import { CropId } from '../src/domain/crops.js';
import { ChapterId, ChoiceId, MomentId } from '../src/domain/lore/storyIds.js';
import { ItemId } from '../src/domain/items.js';
import { resolvePace } from '../src/domain/pace.js';
import { findSaveIssues, isValidSaveData } from '../src/saves/saveSchema.js';
import { NpcId } from '../src/domain/npcs.js';
import { MOISTURE_MS, isMature, resolveStage } from '../src/domain/plots.js';
import { dateOf } from '../src/domain/time/calendar.js';
import { passTime } from '../src/domain/time/passTime.js';
import { describeClock } from '../src/domain/time/clock.js';
import { LoadStatus } from '../src/saves/loadResult.js';
import { SaveProblem, createSaveCodec } from '../src/saves/saveCodec.js';
import { captureSaveData, restoreGameState } from '../src/saves/saveData.js';
import { SAVE_MIGRATIONS, SAVE_VERSION } from '../src/saves/saveMigrations.js';
import { createSaveVault } from '../src/saves/saveVault.js';
import { createAdvancedState, createMemoryStorage, withMigratedDefaults } from './support/saveFixtures.js';

const findIssues = ({ purse }) =>
  Number.isInteger(purse?.coins) && typeof purse.owner === 'string' ? [] : ['purse'];
const migrations = {
  1: ({ coins }) => ({ purse: { coins } }),
  2: ({ purse }) => ({ purse: { ...purse, owner: 'neta' } }),
};
const oldCodec = createSaveCodec({ version: 1, migrations: {}, findIssues: () => [] });
const newCodec = createSaveCodec({ version: 3, migrations, findIssues });
const oldSave = oldCodec.seal({ data: { coins: 42 }, revision: 5, savedAt: 10 });

test('há uma migração para cada versão anterior à atual', () => {
  const expected = Array.from({ length: SAVE_VERSION - 1 }, (_, index) => String(index + 1));
  assert.deepEqual(Object.keys(SAVE_MIGRATIONS), expected);
});

test('aplica as migrações em sequência e preserva os dados', () => {
  const opened = newCodec.open(oldSave);
  assert.deepEqual(opened.save, {
    version: 3,
    revision: 5,
    savedAt: 10,
    data: { purse: { coins: 42, owner: 'neta' } },
  });
});

test('confere a integridade antes de migrar', () => {
  const tampered = { ...oldSave, data: { coins: 43 } };
  assert.equal(newCodec.open(tampered).problem, SaveProblem.CORRUPTED);
});

test('migração ausente ou com defeito protege o save em vez de condená-lo', () => {
  const missing = createSaveCodec({ version: 3, migrations: { 1: migrations[1] }, findIssues });
  const broken = createSaveCodec({
    version: 2,
    migrations: { 1: ({ purse }) => purse.coins },
    findIssues,
  });
  assert.equal(missing.open(oldSave).problem, SaveProblem.UNSUPPORTED);
  assert.equal(broken.open(oldSave).problem, SaveProblem.UNSUPPORTED);
});

test('ao gravar depois de migrar, o save original fica guardado como cópia anterior', async () => {
  const storage = createMemoryStorage({ current: oldSave });
  const vault = createSaveVault({ storage, codec: newCodec });
  const loaded = await vault.load();
  assert.equal(loaded.status, LoadStatus.LOADED);
  await vault.save(loaded.save.data);

  assert.equal(storage.slots.current.version, 3);
  assert.deepEqual(storage.slots.previous, oldSave);
});

const LEGACY_PLOTS = [
  { column: 28, row: 10, moistureMs: 6000, crop: { cropId: CropId.TURNIP, growthMs: 8000 } },
  { column: 29, row: 10, moistureMs: 0, crop: { cropId: CropId.PUMPKIN, growthMs: 42_000 } },
  { column: 30, row: 10, moistureMs: 12_000, crop: null },
];
const LEGACY_ROUTINE = { x: 744, y: 264, stopIndex: 0, restMs: 10, facing: 'down', activity: 'idle' };

const versionSevenData = () => {
  const { needs, calendar, climate, ...data } = captureSaveData(createAdvancedState());
  return data;
};

const versionSixData = () => {
  const { bonds, ...data } = versionSevenData();
  return data;
};

const versionFiveData = () => {
  const { story, ...data } = versionSixData();
  return data;
};

const versionFourData = () => {
  const { stamina, bagLevel, homeChest, ...data } = versionFiveData();
  return data;
};

const versionThreeData = () => {
  const { clock, ...data } = versionFourData();
  return { ...data, plots: LEGACY_PLOTS, routines: { [NpcId.TICO]: LEGACY_ROUTINE } };
};

const versionTwoData = () => {
  const { land, homestead, ...data } = versionThreeData();
  return { ...data, inventory: data.inventory.slice(0, 12) };
};

const versionOneData = () => {
  const { exploration, ...data } = versionTwoData();
  return { ...data, inventory: data.inventory.slice(0, 9) };
};

for (const [version, createData] of [
  [1, versionOneData],
  [2, versionTwoData],
  [3, versionThreeData],
]) {
  test(`um save da versão ${version} abre no horário padrão, sem perder progresso`, () => {
    const oldCodec = createSaveCodec({ version, migrations: {}, findIssues: () => [] });
    const raw = oldCodec.seal({ data: createData(), revision: 9, savedAt: 20 });
    const opened = createSaveCodec().open(JSON.parse(JSON.stringify(raw)));

    assert.equal(opened.ok, true);
    assert.equal(opened.save.revision, 9);
    const { clock, plots, routines, calendar, climate, wilds, ...progress } = restoreGameState(opened.save.data);
    const { clock: _, plots: __, routines: ___, calendar: ____, climate: _____, wilds: ______, ...expected } =
      withMigratedDefaults(createAdvancedState());
    assert.deepEqual(progress, expected);
    assert.deepEqual(describeClock(clock), { day: 1, time: '09:00' });
    assert.deepEqual(routines, {});
    assert.deepEqual(dateOf(calendar, clock.day), { season: 'spring', seasonDay: 1, year: 1 });
    assert.equal(climate.today.day, clock.day);
    assert.deepEqual(Object.keys(wilds.tended).sort(), [...plots.keys()].sort());
  });
}

test('as plantas antigas mantêm o estágio e a umidade na nova escala de tempo', () => {
  const [turnip, pumpkin, wetSoil] = SAVE_MIGRATIONS[3](versionThreeData()).plots;
  assert.equal(resolveStage(turnip.crop), 1);
  assert.equal(turnip.moistureMs, MOISTURE_MS / 2);
  assert.equal(isMature(pumpkin), true);
  assert.deepEqual(wetSoil, { column: 30, row: 10, moistureMs: MOISTURE_MS, crop: null });
});

test('um save da versão 4 ganha energia cheia e o baú de casa, sem perder itens pesados', () => {
  const heavy = Array(24).fill({ itemId: ItemId.STONE, quantity: 99 });
  const codec = createSaveCodec({ version: 4, migrations: {}, findIssues: () => [] });
  const sealed = codec.seal({ data: { ...versionFourData(), inventory: heavy }, revision: 1, savedAt: 1 });
  const { save } = createSaveCodec({ version: SAVE_VERSION, migrations: SAVE_MIGRATIONS, findIssues: findSaveIssues }).open(sealed);
  const state = restoreGameState(save.data);
  assert.equal(state.stamina, 100);
  assert.deepEqual(state.homeChest, Array(20).fill(null));
  assert.deepEqual(state.inventory, heavy);
  assert.ok(resolvePace(state) >= 0.4);
});

test('um save da versão 5 começa as histórias do zero e mantém todo o resto', () => {
  const codec = createSaveCodec({ version: 5, migrations: {}, findIssues: () => [] });
  const raw = codec.seal({ data: versionFiveData(), revision: 4, savedAt: 7 });
  const opened = createSaveCodec().open(JSON.parse(JSON.stringify(raw)));
  assert.equal(opened.ok, true);
  assert.deepEqual(restoreGameState(opened.save.data), withMigratedDefaults(createAdvancedState()));
});

test('capítulos, escolhas e momentos são salvos, e valores desconhecidos são recusados', () => {
  const story = {
    heard: { [ChapterId.AMORA_STANDING]: 2 },
    choices: { [ChoiceId.SUNDAY]: 'close' },
    moments: [MomentId.BEACH_DUSK],
  };
  const data = JSON.parse(JSON.stringify(captureSaveData({ ...createAdvancedState(), story })));
  assert.equal(isValidSaveData(data), true);
  assert.deepEqual(restoreGameState(data).story, story);
  [
    { heard: { 'nao-existe': 2 } },
    { heard: { [ChapterId.AMORA_STANDING]: 0 } },
    { choices: { [ChoiceId.SUNDAY]: 'talvez' } },
    { choices: { toString: 'close' } },
    { moments: ['x'] },
    { moments: [MomentId.BEACH_DUSK, MomentId.BEACH_DUSK] },
  ].forEach((changes) =>
    assert.equal(isValidSaveData({ ...data, story: { ...story, ...changes } }), false, JSON.stringify(changes)),
  );
});

test('um save da versão 6 mantém a história e começa os laços em branco', () => {
  const codec = createSaveCodec({ version: 6, migrations: {}, findIssues: () => [] });
  const raw = codec.seal({ data: versionSixData(), revision: 4, savedAt: 7 });
  const opened = createSaveCodec().open(JSON.parse(JSON.stringify(raw)));
  assert.equal(opened.ok, true);
  assert.deepEqual(restoreGameState(opened.save.data), withMigratedDefaults(createAdvancedState()));
});

test('um save da versão 7 acorda sem fome e sem sede, com o resto igual', () => {
  const codec = createSaveCodec({ version: 7, migrations: {}, findIssues: () => [] });
  const raw = codec.seal({ data: versionSevenData(), revision: 4, savedAt: 7 });
  const opened = createSaveCodec().open(JSON.parse(JSON.stringify(raw)));
  assert.equal(opened.ok, true);
  assert.deepEqual(restoreGameState(opened.save.data), withMigratedDefaults(createAdvancedState()));
});

test('necessidades e água dos cantis são salvas, e valores inválidos são recusados', () => {
  const state = createAdvancedState();
  const canteen = { itemId: ItemId.CANTEEN, quantity: 1, water: 3 };
  const homeChest = state.homeChest.with(0, { ...canteen, water: 1 });
  const inventory = state.inventory.with(23, canteen);
  const needs = { satiety: 41.5, hydration: 12 };
  const data = JSON.parse(JSON.stringify(captureSaveData({ ...state, needs, inventory, homeChest })));
  assert.equal(isValidSaveData(data), true);
  const restored = restoreGameState(data);
  assert.deepEqual(restored.needs, needs);
  assert.deepEqual([restored.inventory[23].water, restored.homeChest[0].water], [3, 1]);
  [
    { needs: null },
    { needs: { satiety: 101, hydration: 5 } },
    { needs: { satiety: 5 } },
    { needs: { satiety: -1, hydration: 5 } },
    ...[{ water: 6 }, { water: -1 }, { water: 1.5 }, { quantity: 2 }, { itemId: ItemId.TURNIP }].map(
      (changes) => ({ inventory: data.inventory.with(23, { ...canteen, ...changes }) }),
    ),
  ].forEach((changes) =>
    assert.equal(isValidSaveData({ ...data, ...changes }), false, JSON.stringify(changes)),
  );
});

test('os laços são salvos, e valores desconhecidos são recusados', () => {
  const bonds = {
    answers: { 'amora-recipe': 'haste', 'breu-missed': 'love' },
    days: { amora: 2, breu: 3 },
    mended: ['amora-recipe'],
  };
  const data = JSON.parse(JSON.stringify(captureSaveData({ ...createAdvancedState(), bonds })));
  assert.equal(isValidSaveData(data), true);
  assert.deepEqual(restoreGameState(data).bonds, bonds);
  [
    { answers: { 'nao-existe': 'love' }, mended: [] },
    { answers: { ...bonds.answers, 'breu-missed': 'empathy' } },
    { answers: { ...bonds.answers, 'breu-missed': 'toString' } },
    { days: { ninguem: 2 } },
    { days: { amora: 0 } },
    { mended: ['breu-missed'] },
    { mended: ['amora-recipe', 'amora-recipe'] },
    { mended: null },
  ].forEach((changes) =>
    assert.equal(
      isValidSaveData({ ...data, bonds: { ...bonds, ...changes } }),
      false,
      JSON.stringify(changes),
    ),
  );
});

test('energia, baú e peso inválidos são recusados', () => {
  const data = captureSaveData(createAdvancedState());
  assert.equal(isValidSaveData(data), true);
  [{ stamina: 101 }, { stamina: -1 }, { stamina: null }, { homeChest: [] }, { bagLevel: 9 }].forEach(
    (changes) => assert.equal(isValidSaveData({ ...data, ...changes }), false, JSON.stringify(changes)),
  );
});
