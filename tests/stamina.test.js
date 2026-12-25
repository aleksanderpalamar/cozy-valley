import assert from 'node:assert/strict';
import { test } from 'node:test';
import { FailureReason } from '../src/domain/failureReason.js';
import { FOODS, eat, isFood } from '../src/domain/foods.js';
import { createGameState } from '../src/domain/gameState.js';
import { countItem, createInventory } from '../src/domain/inventory.js';
import { ItemId } from '../src/domain/items.js';
import { WALK_SPEED, resolveMotion } from '../src/domain/movement.js';
import { spendNeeds } from '../src/domain/needs.js';
import { resolvePace } from '../src/domain/pace.js';
import {
  StaminaLevel,
  drainStamina,
  exert,
  recoverStamina,
  staminaLevelOf,
  strainWalk,
  withEffort,
} from '../src/domain/stamina.js';
import { DRAIN_PER_HOUR, EFFORTS, Effort, MAX_STAMINA } from '../src/domain/staminaConfig.js';
import { passTime } from '../src/domain/time/passTime.js';
import { GAME_HOUR } from '../src/domain/time/timeConfig.js';

const stack = (itemId, quantity) => ({ itemId, quantity });
const rested = (changes = {}) => ({ ...createGameState(), ...changes });
const loaded = (quantity, changes) =>
  rested({ inventory: createInventory(24, [stack(ItemId.WOOD, quantity)]), ...changes });

test('a partida começa com a energia cheia, e ela diminui com as horas', () => {
  assert.equal(createGameState().stamina, MAX_STAMINA);
  assert.equal(drainStamina(50, 3 * GAME_HOUR), 50 - 3 * DRAIN_PER_HOUR);
  assert.equal(drainStamina(1, 24 * GAME_HOUR), 0);
  assert.equal(passTime(rested(), GAME_HOUR).stamina, MAX_STAMINA - DRAIN_PER_HOUR);
});

test('passar o tempo em quadros pequenos ou em um passo só cansa igual', () => {
  let state = rested();
  for (let frame = 0; frame < 600; frame += 1) state = passTime(state, GAME_HOUR / 600);
  assert.ok(Math.abs(state.stamina - passTime(rested(), GAME_HOUR).stamina) < 1e-6);
});

test('a recuperação respeita o limite e acompanha a duração', () => {
  assert.ok(recoverStamina(10, GAME_HOUR) > recoverStamina(10, GAME_HOUR / 2));
  assert.equal(recoverStamina(95, 8 * GAME_HOUR), MAX_STAMINA);
});

test('cada esforço cobra o próprio custo, e o peso aumenta a conta', () => {
  const { cost } = EFFORTS[Effort.CHOP];
  assert.equal(exert(rested(), Effort.CHOP).state.stamina, MAX_STAMINA - cost);
  assert.ok(exert(loaded(39), Effort.CHOP).state.stamina < MAX_STAMINA - cost);
});

test('com pouca energia, os esforços mais pesados param primeiro', () => {
  const allowed = (stamina) =>
    Object.values(Effort).filter((effort) => exert(rested({ stamina }), effort).ok);
  assert.equal(allowed(MAX_STAMINA).length, Object.keys(Effort).length);
  assert.ok(allowed(10).length < allowed(18).length);
  assert.ok(allowed(10).includes(Effort.WATER));
  assert.equal(allowed(10).includes(Effort.RAISE), false);
  assert.deepEqual(allowed(0), []);
  assert.equal(exert(rested({ stamina: 0 }), Effort.TILL).reason, FailureReason.TOO_TIRED);
});

test('uma ação que falhou não cobra energia nem esconde o motivo', () => {
  const failed = { ok: false, reason: FailureReason.NOT_TILLED };
  assert.equal(withEffort(rested(), failed, Effort.WATER), failed);
  const done = { ok: true, state: { plots: 'x' }, action: 'water' };
  const result = withEffort(rested(), done, Effort.WATER);
  assert.deepEqual(result.state, {
    plots: 'x',
    stamina: MAX_STAMINA - EFFORTS[Effort.WATER].cost,
    needs: spendNeeds(rested().needs, EFFORTS[Effort.WATER].cost),
  });
  assert.equal(result.action, 'water');
  assert.equal(withEffort(rested({ stamina: 0 }), done, null), done);
});

test('os três níveis de energia seguem as faixas configuradas', () => {
  assert.deepEqual([100, 60, 59, 25, 24, 0].map(staminaLevelOf), [
    StaminaLevel.HIGH,
    StaminaLevel.HIGH,
    StaminaLevel.MEDIUM,
    StaminaLevel.MEDIUM,
    StaminaLevel.LOW,
    StaminaLevel.LOW,
  ]);
});

test('andar leve não cansa; carregado, cansa um pouco', () => {
  const light = rested();
  assert.equal(strainWalk(light, GAME_HOUR), light);
  assert.ok(strainWalk(loaded(35), GAME_HOUR).stamina < MAX_STAMINA);
  assert.equal(strainWalk(loaded(99, { stamina: 0 }), GAME_HOUR).stamina, 0);
});

test('cansada e carregada demais, a raposinha ainda anda', () => {
  assert.equal(resolvePace(rested()), 1);
  assert.ok(resolvePace(loaded(35)) < 1);
  assert.ok(resolvePace(rested({ stamina: 5 })) < 1);
  const inventory = createInventory(24, Array(24).fill(stack(ItemId.STONE, 99)));
  assert.ok(resolvePace(rested({ stamina: 0, inventory })) >= 0.4);
  const right = { up: false, down: false, left: false, right: true };
  assert.equal(resolveMotion(right, 'down', 0.5).velocity.x, WALK_SPEED / 2);
});

test('a velocidade cai aos poucos a cada quilo depois da metade da carga', () => {
  const paces = [20, 25, 30, 35, 39, 60, 80].map((wood) => resolvePace(loaded(wood)));
  assert.equal(paces[0], 1);
  paces.slice(1).forEach((pace, index) => {
    assert.ok(pace < paces[index]);
    assert.ok(paces[index] - pace < 0.15);
  });
  assert.ok(paces[4] < 0.7);
});

test('quanto mais peso, mais energia custam o golpe e a caminhada', () => {
  const spend = (act) => [20, 25, 30, 35, 39, 60].map((wood) => MAX_STAMINA - act(loaded(wood)));
  const chops = spend((state) => exert(state, Effort.CHOP).state.stamina);
  const walks = spend((state) => strainWalk(state, GAME_HOUR).stamina);
  [chops, walks].forEach((costs) =>
    costs.slice(1).forEach((cost, index) => assert.ok(cost > costs[index])),
  );
  assert.ok(chops[4] > chops[0] * 1.4);
});

test('comer recupera energia, gasta um alimento e respeita o limite', () => {
  const state = rested({
    stamina: 40,
    inventory: createInventory(24, [stack(ItemId.TURNIP, 2), stack(ItemId.STONE, 1)]),
  });
  const meal = eat(state, ItemId.TURNIP);
  assert.equal(meal.state.stamina, 40 + FOODS[ItemId.TURNIP].stamina);
  assert.equal(countItem(meal.state.inventory, ItemId.TURNIP), 1);
  assert.equal(eat({ ...state, stamina: 95 }, ItemId.TURNIP).state.stamina, MAX_STAMINA);
  assert.equal(eat({ ...state, stamina: 100 }, ItemId.TURNIP).reason, FailureReason.NOT_HUNGRY);
  assert.equal(eat(state, ItemId.STONE).reason, FailureReason.NOT_USABLE);
  assert.equal(eat(state, ItemId.RADISH).reason, FailureReason.NOT_ENOUGH_ITEMS);
  assert.equal(isFood(ItemId.TURNIP_SEEDS), false);
  assert.equal(isFood(null), false);
});
