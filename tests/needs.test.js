import assert from 'node:assert/strict';
import { test } from 'node:test';
import { createGameState } from '../src/domain/gameState.js';
import { addItem } from '../src/domain/inventory.js';
import { ItemId } from '../src/domain/items.js';
import { resolvePace } from '../src/domain/pace.js';
import { NeedLevel, createNeeds, drainNeeds, needLevelOf, recoveryRateOf } from '../src/domain/needs.js';
import { MAX_NEED, NEED_LEVELS, NEED_RATES, Need, REST_NEEDS } from '../src/domain/needsConfig.js';
import { forecastRest, restUntil } from '../src/domain/rest.js';
import { exert, strainWalk } from '../src/domain/stamina.js';
import { EFFORTS, Effort } from '../src/domain/staminaConfig.js';
import { passTime } from '../src/domain/time/passTime.js';
import { GAME_HOUR, atTime } from '../src/domain/time/timeConfig.js';

const { SATIETY, HYDRATION } = Need;
const withNeeds = (satiety, hydration, changes = {}) => ({
  ...createGameState(),
  needs: { satiety, hydration },
  ...changes,
});
const at = (day, hour) => ({ day, minutes: atTime(hour) });

test('a partida começa sem fome nem sede, e cada necessidade segue o próprio ritmo', () => {
  assert.deepEqual(createGameState().needs, { satiety: MAX_NEED, hydration: MAX_NEED });
  const { needs } = passTime(createGameState(), 2 * GAME_HOUR);
  assert.equal(needs[SATIETY], MAX_NEED - 2 * NEED_RATES[SATIETY].perHour);
  assert.equal(needs[HYDRATION], MAX_NEED - 2 * NEED_RATES[HYDRATION].perHour);
  assert.notEqual(needs[SATIETY], needs[HYDRATION]);
});

test('quadros pequenos ou um passo só consomem igual, e nada fica negativo', () => {
  let state = createGameState();
  for (let frame = 0; frame < 600; frame += 1) state = passTime(state, GAME_HOUR / 600);
  const once = passTime(createGameState(), GAME_HOUR);
  Object.values(Need).forEach((need) =>
    assert.ok(Math.abs(state.needs[need] - once.needs[need]) < 1e-6, need),
  );
  assert.deepEqual(drainNeeds(createNeeds(), 900 * GAME_HOUR), { satiety: 0, hydration: 0 });
});

test('um dia inteiro acordada, com bastante trabalho, cabe sem interrupções', () => {
  let state = passTime(createGameState(), 14 * GAME_HOUR);
  for (let blow = 0; blow < 40; blow += 1) {
    state = { ...exert({ ...state, stamina: MAX_NEED }, Effort.CHOP).state };
  }
  Object.values(Need).forEach((need) => assert.ok(state.needs[need] > NEED_LEVELS.low, need));
});

test('o esforço gasta um pouco das duas, e o que falhou não gasta nada', () => {
  const state = createGameState();
  const { cost } = EFFORTS[Effort.MINE];
  const { needs } = exert(state, Effort.MINE).state;
  assert.equal(needs[SATIETY], MAX_NEED - cost * NEED_RATES[SATIETY].perEffort);
  assert.equal(needs[HYDRATION], MAX_NEED - cost * NEED_RATES[HYDRATION].perEffort);
  assert.equal(exert({ ...state, stamina: 0 }, Effort.MINE).ok, false);
  const heavy = addItem(state.inventory, ItemId.WOOD, 39).inventory;
  assert.ok(strainWalk({ ...state, inventory: heavy }, GAME_HOUR).needs[HYDRATION] < MAX_NEED);
  assert.equal(strainWalk(state, GAME_HOUR), state);
});

test('dormir consome devagar e nunca faz acordar com necessidade baixa', () => {
  const night = restUntil({ ...createGameState(), clock: at(1, 22) }, at(2, 6));
  assert.equal(
    night.needs[HYDRATION],
    MAX_NEED - 8 * NEED_RATES[HYDRATION].perHour * REST_NEEDS.pace,
  );
  const peckish = restUntil(withNeeds(REST_NEEDS.floor + 1, 10, { clock: at(1, 22) }), at(2, 6));
  assert.deepEqual(peckish.needs, { satiety: REST_NEEDS.floor, hydration: 10 });
  assert.ok(REST_NEEDS.floor >= NEED_LEVELS.low);
});

test('estar bem cuidada melhora o descanso; estar com fome só deixa o descanso de sempre', () => {
  const restOf = (satiety, hydration) =>
    forecastRest(withNeeds(satiety, hydration, { stamina: 10, clock: at(1, 13) }), at(1, 15)).gained;
  assert.equal(recoveryRateOf({ satiety: 0, hydration: 0 }), 1);
  assert.ok(recoveryRateOf({ satiety: 100, hydration: 0 }) > 1);
  assert.equal(restOf(0, 0), 25);
  assert.ok(restOf(100, 0) > restOf(0, 0));
  assert.ok(restOf(100, 100) > restOf(100, 0));
});

test('fome e sede no zero não punem: nada se perde, e tudo continua permitido', () => {
  const empty = withNeeds(0, 0);
  const full = createGameState();
  const [later, usual] = [empty, full].map((state) => passTime(state, 5 * GAME_HOUR));
  ['stamina', 'inventory', 'economy', 'bonds', 'quests', 'location'].forEach((field) =>
    assert.deepEqual(later[field], usual[field], field),
  );
  assert.equal(resolvePace(empty), resolvePace(full));
  Object.values(Effort).forEach((effort) => {
    assert.equal(exert(empty, effort).ok, true, effort);
    assert.equal(exert(empty, effort).state.stamina, exert(full, effort).state.stamina);
  });
});

test('os níveis seguem as faixas configuradas', () => {
  assert.deepEqual(
    [100, NEED_LEVELS.comfort, NEED_LEVELS.comfort - 1, NEED_LEVELS.low, NEED_LEVELS.low - 1, 0].map(needLevelOf),
    [NeedLevel.HIGH, NeedLevel.HIGH, NeedLevel.MEDIUM, NeedLevel.MEDIUM, NeedLevel.LOW, NeedLevel.LOW],
  );
});
