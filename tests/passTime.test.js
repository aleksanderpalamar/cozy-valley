import assert from 'node:assert/strict';
import { test } from 'node:test';
import { CROPS, CropId, LAST_STAGE } from '../src/domain/crops.js';
import { createGameState } from '../src/domain/gameState.js';
import { SPECIES, SpeciesId } from '../src/domain/livestock.js';
import { MOISTURE_MS, isMature } from '../src/domain/plots.js';
import { StructureKind } from '../src/domain/structures.js';
import { describeClock } from '../src/domain/time/clock.js';
import { restUntil } from '../src/domain/rest.js';
import { findNextMorning, passTime } from '../src/domain/time/passTime.js';
import { GAME_MINUTE, atTime } from '../src/domain/time/timeConfig.js';

const sleepUntilMorning = (state) => restUntil(state, findNextMorning(state.clock));
const HOUR = 60 * GAME_MINUTE;
const crop = (cropId, growthMs = 0) => ({ moistureMs: MOISTURE_MS, crop: { cropId, growthMs } });
const evening = (changes = {}) => ({
  ...createGameState(),
  clock: { day: 2, minutes: atTime(22) },
  ...changes,
});
const coopWith = (feed, ...animals) => ({
  lastId: 9,
  buildings: [{ buildingId: 'b1', kind: StructureKind.COOP, column: 1, row: 1, storage: [], feed }],
  animals: animals.map((animal, index) => ({
    animalId: `a${index}`,
    speciesId: SpeciesId.HEN,
    name: `Galinha ${index}`,
    homeId: 'b1',
    fedMs: 0,
    hasProduct: false,
    ...animal,
  })),
});

test('o mesmo intervalo avança relógio, plantas, coletas, mata e animais', () => {
  const state = evening({
    plots: new Map([['1,1', crop(CropId.TURNIP)]]),
    exploration: { ...createGameState().exploration, gathered: { 'beach:1,1': 3 * HOUR } },
    land: { cleared: { 'road:50,5': 2 * HOUR, 'farm:5,8': null } },
    homestead: coopWith(1, {}),
  });
  const later = passTime(state, HOUR);

  assert.deepEqual(describeClock(later.clock), { day: 2, time: '23:00' });
  assert.equal(later.plots.get('1,1').crop.growthMs, HOUR);
  assert.equal(later.exploration.gathered['beach:1,1'], 2 * HOUR);
  assert.deepEqual(later.land.cleared, { 'road:50,5': HOUR, 'farm:5,8': null });
  assert.equal(later.homestead.buildings[0].feed, 0);
  assert.equal(later.homestead.animals[0].fedMs, SPECIES[SpeciesId.HEN].productMs - HOUR);
});

test('dormir leva até as seis da manhã seguinte e aplica a noite inteira', () => {
  const nearlyRipe = CROPS[CropId.RADISH].stageMs * LAST_STAGE - HOUR;
  const morning = sleepUntilMorning(
    evening({
      plots: new Map([
        ['1,1', crop(CropId.RADISH, nearlyRipe)],
        ['2,1', { moistureMs: 0, crop: { cropId: CropId.TURNIP, growthMs: 5 } }],
      ]),
      exploration: { ...createGameState().exploration, gathered: { 'beach:1,1': 4 * HOUR } },
      land: { cleared: { 'road:50,5': 6 * HOUR } },
      homestead: coopWith(4, { fedMs: 1000 }, {}),
    }),
  );

  assert.deepEqual(describeClock(morning.clock), { day: 3, time: '06:00' });
  assert.equal(isMature(morning.plots.get('1,1')), true);
  assert.equal(morning.plots.get('1,1').moistureMs, 0);
  assert.equal(morning.plots.get('2,1').crop.growthMs, 5);
  assert.deepEqual(morning.exploration.gathered, {});
  assert.deepEqual(morning.land.cleared, {});
  assert.deepEqual(morning.homestead.animals.map(({ hasProduct }) => hasProduct), [true, true]);
  assert.equal(morning.homestead.buildings[0].feed, 3);
});

test('dormir de madrugada acorda no mesmo dia', () => {
  const state = evening({ clock: { day: 3, minutes: atTime(4, 30) } });
  assert.deepEqual(describeClock(sleepUntilMorning(state).clock), { day: 3, time: '06:00' });
});

test('dormir não custa moedas, itens nem missões e recoloca cada morador na sua rotina', () => {
  const state = evening({ routines: { tico: { x: 1 } } });
  const morning = sleepUntilMorning(state);
  ['economy', 'inventory', 'quests', 'metNpcs', 'location'].forEach((field) =>
    assert.equal(morning[field], state[field], field),
  );
  assert.deepEqual(morning.routines, {});
});

test('nada renasce debaixo dos pés do jogador', () => {
  const location = { regionId: 'road', column: 50, row: 4, facing: 'down' };
  const state = evening({ location, land: { cleared: { 'road:50,5': 10, 'road:52,5': 10 } } });
  assert.deepEqual(Object.keys(passTime(state, HOUR).land.cleared), ['road:50,5']);
});
