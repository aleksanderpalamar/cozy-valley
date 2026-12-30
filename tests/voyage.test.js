import assert from 'node:assert/strict';
import { test } from 'node:test';
import { FailureReason } from '../src/domain/failureReason.js';
import { createGameState } from '../src/domain/gameState.js';
import { RegionId } from '../src/domain/regions.js';
import { SeaAct, fallbackCrossing, listCrossings, needsAir } from '../src/domain/sea/crossings.js';
import { returnSafely } from '../src/domain/sea/safeReturn.js';
import { MOORING, PIER, PIER_REGION, SEABEDS, isSubmerged } from '../src/domain/sea/seaPlaces.js';
import { describeSeaSign } from '../src/domain/sea/seaSign.js';
import { AirSource } from '../src/domain/sea/seaState.js';
import { returnToSupport } from '../src/domain/sea/voyage.js';
import { act, arrive } from './support/seaPlay.js';
import { freeDiver, fullDiver, placedAt } from './support/seaScenario.js';

const { OPEN_SEA, SEA_SHALLOWS, SEA_BLUE } = RegionId;
const { FISH, SWIM, EMBARK, LAND, DIVE, SURFACE } = SeaAct;
const onPier = (state) => placedAt(state, PIER_REGION, PIER.column, PIER.row);
const sailTo = (state, column, row) => ({ ...state, location: { ...state.location, column, row } });
const actsAt = (state) => listCrossings(state, state.location.regionId).flatMap(({ choices }) => choices);
const belowPier = () => act(act(onPier(freeDiver()), SWIM).state, DIVE).state;

test('no píer dá para pescar, nadar ou entrar no barco', () => {
  assert.deepEqual(actsAt(onPier(freeDiver())), [FISH, SWIM, EMBARK]);
});

test('qualquer pessoa pode remar, e o barco sai de perto do píer', () => {
  const { state } = act(onPier(createGameState()), EMBARK);
  assert.equal(state.location.regionId, OPEN_SEA);
  assert.equal(state.location.column, MOORING.column);
  assert.equal(state.sea.isAboard, true);
  assert.equal(act(state, DIVE).reason, FailureReason.NEEDS_LESSON);
});

test('o barco espera no lugar do mergulho, e subir ao lado dele é subir nele', () => {
  const aboard = sailTo(act(onPier(fullDiver()), EMBARK).state, 135, 45);
  const below = act(aboard, DIVE).state;
  assert.equal(below.location.regionId, SEA_BLUE);
  assert.deepEqual([below.sea.boat.column, below.sea.boat.row], [135, 45]);
  assert.equal(below.sea.source, AirSource.TANK);
  assert.match(fallbackCrossing(below, SEA_BLUE, below.location).label, /barco/);
  const back = act({ ...below, sea: { ...below.sea, tank: 0.3 } }, SURFACE).state;
  assert.equal(back.sea.isAboard, true);
  assert.equal(back.sea.tank, 1);
});

test('longe do barco, quem sobe fica boiando e o cilindro não enche', () => {
  const aboard = sailTo(act(onPier(fullDiver()), EMBARK).state, 135, 45);
  const below = act(aboard, DIVE).state;
  const far = { ...below, sea: { ...below.sea, tank: 0.4 }, location: { ...below.location, column: 36, row: 14 } };
  const up = act(far, SURFACE).state;
  assert.equal(up.location.regionId, OPEN_SEA);
  assert.deepEqual([up.sea.isAboard, up.sea.tank], [false, 0.4]);
  assert.deepEqual([up.location.column, up.location.row], [36 + SEABEDS[SEA_BLUE].column, 14 + SEABEDS[SEA_BLUE].row]);
  assert.ok(actsAt(up).includes(EMBARK));
  assert.match(describeSeaSign(up, OPEN_SEA, up.location).ways.join(' '), /Barco: \S \d+ m/);
});

test('desentrar no barco devolve ao píer com tudo na mochila', () => {
  const start = onPier(fullDiver());
  const home = act(act(start, EMBARK).state, LAND).state;
  assert.equal(home.location.regionId, PIER_REGION);
  assert.deepEqual(home.inventory, start.inventory);
  assert.equal(home.sea.boat, null);
});

test('sem ar, a volta é para o barco ou para o píer, sem perder nada', () => {
  const fromPier = belowPier();
  assert.equal(fromPier.location.regionId, SEA_SHALLOWS);
  const ashore = arrive(returnToSupport({ ...fromPier, sea: { ...fromPier.sea, breath: 0 } }));
  assert.equal(ashore.location.regionId, PIER_REGION);
  const below = act(sailTo(act(onPier(fullDiver()), EMBARK).state, 135, 45), DIVE).state;
  const aboard = arrive(returnToSupport({ ...below, sea: { ...below.sea, tank: 0 } }));
  assert.deepEqual([aboard.location.regionId, aboard.location.column], [OPEN_SEA, 135]);
  [[ashore, fromPier], [aboard, below]].forEach(([after, before]) => {
    assert.deepEqual(after.inventory, before.inventory);
    assert.deepEqual(after.economy, before.economy);
    assert.equal(after.stamina, before.stamina);
    assert.deepEqual([after.sea.breath, after.sea.tank], [1, 1]);
  });
});

test('com pouco ar, subir passa na frente de tudo', () => {
  const below = belowPier();
  assert.equal(needsAir(below), false);
  assert.equal(needsAir({ ...below, sea: { ...below.sea, breath: 0.2 } }), true);
});

test('abrir uma partida interrompida no fundo leva a um lugar seguro', () => {
  const lost = placedAt(fullDiver(), SEA_BLUE, 30, 14, { boat: null, tank: 0.1, source: AirSource.TANK });
  const withBoat = { ...lost, sea: { ...lost.sea, boat: { column: 135, row: 45, facing: 'left' } } };
  const inWall = { ...lost, sea: { ...lost.sea, boat: { column: 0, row: 0, facing: 'left' } } };
  assert.equal(returnSafely(lost).location.regionId, PIER_REGION);
  assert.equal(returnSafely(inWall).location.regionId, PIER_REGION);
  const boarded = returnSafely(withBoat);
  assert.deepEqual([boarded.location.regionId, boarded.location.column, boarded.sea.isAboard], [OPEN_SEA, 135, true]);
  [lost, withBoat, inWall].forEach((state) => {
    const safe = returnSafely(state);
    assert.equal(isSubmerged(safe.location.regionId), false);
    assert.deepEqual(safe.inventory, state.inventory);
    assert.equal(safe.sea.tank, 1);
    assert.deepEqual(returnSafely(safe), safe);
  });
});
