import assert from 'node:assert/strict';
import { test } from 'node:test';
import { CAVE_LEVELS, DEEP_LEVEL_IDS } from '../src/domain/cave/caveLevels.js';
import { DEPOSITS } from '../src/domain/cave/deposits.js';
import { resolveTripArrival } from '../src/domain/doors.js';
import { visitRegion } from '../src/domain/exploration.js';
import { strikeNode } from '../src/domain/harvesting.js';
import { CaseId, EvidenceId } from '../src/domain/inquiry/inquiryIds.js';
import { noteEvidence } from '../src/domain/inquiry/inquiry.js';
import { countItem } from '../src/domain/inventory.js';
import { ItemId } from '../src/domain/items.js';
import { Direction } from '../src/domain/direction.js';
import { resolveLand } from '../src/domain/land.js';
import { Prop } from '../src/domain/props.js';
import { regionMapOf } from '../src/domain/regionMaps.js';
import { RegionId } from '../src/domain/regions.js';
import { restUntil } from '../src/domain/rest.js';
import { createSaveCodec } from '../src/saves/saveCodec.js';
import { captureSaveData, restoreGameState } from '../src/saves/saveData.js';
import { SAVE_VERSION } from '../src/saves/saveMigrations.js';
import { findSaveIssues } from '../src/saves/saveSchema.js';
import { createSaveVault } from '../src/saves/saveVault.js';
import { finishCase } from './support/inquiryScenario.js';
import { withPracticalLessons } from './support/learned.js';
import { createAdvancedState, createMemoryDatabase } from './support/saveFixtures.js';
import { withOldCharacter } from './support/oldCharacter.js';

const copy = (value) => JSON.parse(JSON.stringify(value));
const reload = (state) => restoreGameState(copy(captureSaveData(state)));
const PICK = { itemId: ItemId.PICKAXE, strikes: 99 };

const mineFirst = (state, regionId, type) => {
  const map = resolveLand(regionMapOf(regionId), regionId, state);
  const target = map.props.find((prop) => prop.type === type);
  return strikeNode(state, { regionId, map, target, ...PICK }).state;
};
const countOf = (state, regionId, type) =>
  resolveLand(regionMapOf(regionId), regionId, state).props.filter((prop) => prop.type === type).length;

const explorer = () => {
  const visited = CAVE_LEVELS.map(({ regionId }) => regionId).reduce(visitRegion, withPracticalLessons(createAdvancedState()));
  const mined = mineFirst(visited, RegionId.CAVE_ANCIENT, Prop.GOLD_VEIN);
  const opened = mineFirst(mined, RegionId.CAVE_DEPTHS, Prop.RUBBLE);
  return {
    ...noteEvidence(opened, EvidenceId.TOOL_ROW),
    location: { regionId: RegionId.CAVE_ANCIENT, column: 28, row: 34, facing: Direction.UP },
  };
};

test('uma partida da versão 21 abre na nova com tudo igual: gruta, bolsa, progresso e moedas', () => {
  const old = captureSaveData(mineFirst(createAdvancedState(), RegionId.CAVE, Prop.ORE));
  const codec = createSaveCodec({ version: 21, migrations: {}, findIssues: () => [] });
  const { ok, save } = createSaveCodec().open(copy(codec.seal({ data: withOldCharacter(old, 21), revision: 4, savedAt: 7 })));
  assert.equal(ok, true);
  assert.equal(save.version, SAVE_VERSION);
  assert.deepEqual(save.data, copy(old));
});

test('nível, posição, veios, passagem, acessos e pistas voltam iguais ao recarregar', () => {
  const state = explorer();
  assert.deepEqual(findSaveIssues(copy(captureSaveData(state))), []);
  const restored = reload(state);
  ['location', 'land', 'exploration', 'inquiry', 'inventory', 'library'].forEach((part) =>
    assert.deepEqual(restored[part], state[part], part),
  );
});

test('dormir e recarregar não devolve o veio antes da hora nem duplica o que foi tirado', () => {
  const state = explorer();
  const left = countOf(state, RegionId.CAVE_ANCIENT, Prop.GOLD_VEIN);
  const rested = reload(restUntil(reload(state), { day: state.clock.day + 1, minutes: 480 }));
  assert.equal(countOf(rested, RegionId.CAVE_ANCIENT, Prop.GOLD_VEIN), left);
  assert.equal(countItem(rested.inventory, ItemId.GOLD_ORE), 1);
  assert.equal(countOf(rested, RegionId.CAVE_DEPTHS, Prop.RUBBLE), 0);
  const later = restUntil(rested, { day: state.clock.day + 9, minutes: 480 });
  assert.equal(countOf(later, RegionId.CAVE_ANCIENT, Prop.GOLD_VEIN), left + 1);
  assert.equal(countOf(later, RegionId.CAVE_DEPTHS, Prop.RUBBLE), 0);
});

test('a história da galeria só se conclui uma vez, em qualquer recarga', () => {
  const done = reload(finishCase(createAdvancedState(), CaseId.DEPTHS, 'tell'));
  assert.equal(done.inquiry.endings[CaseId.DEPTHS].endingId ?? done.inquiry.endings[CaseId.DEPTHS], 'tell');
  assert.deepEqual(finishCase(done, CaseId.DEPTHS, 'rest').inquiry.endings, done.inquiry.endings);
});

test('quem volta num lugar que virou parede acorda em chão livre do mesmo nível', () => {
  DEEP_LEVEL_IDS.forEach((regionId) => {
    const map = regionMapOf(regionId);
    const { column, row, facing } = resolveTripArrival(regionId, map, {
      regionId,
      resumeAt: { regionId, column: 0.5, row: 0.5, facing: Direction.DOWN },
    });
    assert.equal(map.solid[Math.floor(row)][Math.floor(column)], false, regionId);
    assert.ok(facing);
  });
});

test('os três espaços guardam grutas independentes', async () => {
  const database = createMemoryDatabase();
  const codec = createSaveCodec();
  const vaults = [1, 2, 3].map((slotId) => createSaveVault({ storage: database.slot(slotId), codec }));
  await Promise.all(vaults.map((vault) => vault.load()));
  await vaults[0].fill(captureSaveData(explorer()));
  await vaults[1].fill(captureSaveData(createAdvancedState()));
  const [first, second, third] = await Promise.all(vaults.map((vault) => vault.load()));
  assert.ok(Object.keys(first.save.data.land.cleared).length > 0);
  assert.deepEqual(second.save.data.land.cleared, {});
  assert.equal(third.save ?? null, null);
});

test('todo depósito com história de renovação tem tipo de minério no mapa', () => {
  Object.keys(DEPOSITS).forEach((type) =>
    assert.ok(DEEP_LEVEL_IDS.some((regionId) => regionMapOf(regionId).props.some((prop) => prop.type === type)), type),
  );
});
