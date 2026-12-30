import assert from 'node:assert/strict';
import { test } from 'node:test';
import { createGameState } from '../src/domain/gameState.js';
import { ItemId } from '../src/domain/items.js';
import { RegionId } from '../src/domain/regions.js';
import { Gait, gaitOf, gaitPace } from '../src/domain/sea/gait.js';
import { glide } from '../src/domain/sea/glide.js';
import { SeaAct } from '../src/domain/sea/crossings.js';
import { AirSource } from '../src/domain/sea/seaState.js';
import { describeArrival, describeSafeReturn } from '../src/sea/seaMessages.js';
import { ExitId } from '../src/domain/regions.js';
import { createTravelGate } from '../src/world/travelGate.js';
import { carrying } from './support/seaScenario.js';

const state = createGameState();
const aboard = { ...state, sea: { ...state.sea, isAboard: true } };
const WATER = Object.freeze({ grip: 4, drag: 2 });

test('em terra se anda, no barco se rema, na superfície se boia e no fundo se nada', () => {
  assert.equal(gaitOf(state, RegionId.BEACH), Gait.WALK);
  assert.equal(gaitOf(aboard, RegionId.OPEN_SEA), Gait.ROW);
  assert.equal(gaitOf(state, RegionId.OPEN_SEA), Gait.FLOAT);
  assert.equal(gaitOf(state, RegionId.SEA_REEF), Gait.SWIM);
});

test('nadadeira ajuda só dentro da água', () => {
  const finned = carrying(state, ItemId.FINS);
  assert.ok(gaitPace(finned, Gait.SWIM) > gaitPace(state, Gait.SWIM));
  assert.equal(gaitPace(finned, Gait.WALK), 1);
  assert.equal(gaitPace(finned, Gait.ROW), 1);
});

test('o embalo cresce aos poucos, some aos poucos e para de verdade', () => {
  let velocity = { x: 0, y: 0 };
  velocity = glide(velocity, { x: 60, y: 0 }, WATER, 0.1);
  assert.ok(velocity.x > 0 && velocity.x < 60);
  for (let step = 0; step < 40; step += 1) velocity = glide(velocity, { x: 60, y: 0 }, WATER, 0.1);
  assert.ok(velocity.x > 59);
  velocity = glide(velocity, { x: 0, y: 0 }, WATER, 0.1);
  assert.ok(velocity.x > 0 && velocity.x < 60);
  for (let step = 0; step < 60; step += 1) velocity = glide(velocity, { x: 0, y: 0 }, WATER, 0.1);
  assert.deepEqual(velocity, { x: 0, y: 0 });
});

test('o embalo não depende de quantos quadros por segundo o aparelho faz', () => {
  const after = (seconds, steps) =>
    Array.from({ length: steps }).reduce((speed) => glide(speed, { x: 60, y: 0 }, WATER, seconds / steps), { x: 0, y: 0 }).x;
  assert.ok(Math.abs(after(0.5, 5) - after(0.5, 60)) < 0.001);
});

test('uma passagem funda demais avisa uma vez, e deixa passar quando dá', () => {
  const [trips, refusals] = [[], []];
  let isReady = false;
  const gate = createTravelGate({
    regionId: RegionId.SEA_REEF,
    map: { exits: [{ exitId: ExitId.EAST, column: 5, row: 2 }] },
    onLeave: (trip) => trips.push(trip),
    onRefuse: (check) => refusals.push(check),
    checkTrip: ({ regionId }) => ({ ok: isReady, regionId }),
  });
  gate.check({ column: 5, row: 2 });
  gate.check({ column: 5, row: 2 });
  assert.deepEqual([trips.length, refusals.length], [0, 1]);
  gate.check({ column: 4, row: 2 });
  isReady = true;
  gate.check({ column: 5, row: 2 });
  assert.deepEqual(trips, [{ regionId: RegionId.SEA_BLUE, exitId: ExitId.WEST }]);
});

test('chegadas e voltas seguras têm mensagem', () => {
  [RegionId.OPEN_SEA, RegionId.BEACH].forEach((regionId) => assert.match(describeSafeReturn(regionId), /Está tudo com você/));
  [SeaAct.EMBARK, SeaAct.LAND].forEach((act) => assert.ok(describeArrival(act)));
  assert.deepEqual(Object.values(AirSource), ['breath', 'tank']);
});
