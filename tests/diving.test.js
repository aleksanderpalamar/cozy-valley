import assert from 'node:assert/strict';
import { test } from 'node:test';
import { FailureReason } from '../src/domain/failureReason.js';
import { createGameState } from '../src/domain/gameState.js';
import { ItemId } from '../src/domain/items.js';
import { BOOKS } from '../src/domain/library/books.js';
import { BookId } from '../src/domain/library/libraryIds.js';
import { RECIPES } from '../src/domain/recipes.js';
import { RegionId } from '../src/domain/regions.js';
import { AirLevel, airLevelOf, breathe, isOutOfAir, readAir } from '../src/domain/sea/air.js';
import { checkDepth, checkDescent } from '../src/domain/sea/depthRules.js';
import { DIVING_GEAR } from '../src/domain/sea/gearItems.js';
import { listWorn } from '../src/domain/sea/gear.js';
import { SEABED_IDS } from '../src/domain/sea/seaPlaces.js';
import { AirSource } from '../src/domain/sea/seaState.js';
import { GAME_MINUTE } from '../src/domain/time/timeConfig.js';
import { passTime } from '../src/domain/time/passTime.js';
import { describeAirWarning } from '../src/sea/seaMessages.js';
import { readBook } from './support/learned.js';
import { carrying, freeDiver, fullDiver, maskedDiver, placedAt } from './support/seaScenario.js';
import { spend } from './support/seaPlay.js';

const { SEA_SHALLOWS, SEA_REEF, SEA_WRECK, SEA_BLUE, SEA_DEEP, BEACH, FARM } = RegionId;
const { BREATH, TANK } = AirSource;
const underwater = (state, source) => placedAt(state, SEA_SHALLOWS, 8, 14, { source });

test('ter o equipamento não basta: antes é preciso aprender', () => {
  const equipped = carrying(createGameState(), ...DIVING_GEAR);
  SEABED_IDS.forEach((regionId) => {
    const check = checkDepth(equipped, regionId);
    assert.equal(check.ok, false);
    assert.equal(check.reason, FailureReason.NEEDS_LESSON);
  });
});

test('ler o manual na biblioteca libera o mergulho e o cilindro', () => {
  assert.ok(BOOKS[BookId.DIVING]);
  const reader = readBook(createGameState(), BookId.DIVING);
  assert.equal(checkDepth(reader, SEA_SHALLOWS).ok, true);
  assert.equal(checkDepth(carrying(reader, ...DIVING_GEAR), SEA_DEEP).ok, true);
});

test('cada profundidade pede o seu equipamento e diz o que falta', () => {
  assert.equal(checkDepth(freeDiver(), SEA_SHALLOWS).ok, true);
  assert.deepEqual(checkDepth(freeDiver(), SEA_REEF).missing, [ItemId.DIVING_MASK]);
  assert.equal(checkDepth(maskedDiver(), SEA_REEF).ok, true);
  [SEA_WRECK, SEA_BLUE].forEach((regionId) =>
    assert.deepEqual(checkDepth(maskedDiver(), regionId).missing, [ItemId.DIVING_SUIT, ItemId.AIR_TANK]),
  );
  const withoutLantern = { ...fullDiver(), inventory: fullDiver().inventory.filter((slot) => slot?.itemId !== ItemId.SEA_LANTERN) };
  assert.deepEqual(checkDepth(withoutLantern, SEA_DEEP).missing, [ItemId.SEA_LANTERN]);
  SEABED_IDS.forEach((regionId) => assert.equal(checkDepth(fullDiver(), regionId).ok, true, regionId));
});

test('em terra ninguém pede equipamento, e o cilindro vazio não desce', () => {
  assert.equal(checkDescent(createGameState(), FARM).ok, true);
  const empty = { ...fullDiver(), sea: { ...fullDiver().sea, tank: 0 } };
  assert.equal(checkDepth(empty, SEA_BLUE).reason, FailureReason.TANK_EMPTY);
});

test('todo equipamento é feito com receita, a partir de coisas que o vale tem', () => {
  DIVING_GEAR.forEach((itemId) => {
    const recipe = Object.values(RECIPES).find(({ product }) => product.itemId === itemId);
    assert.ok(recipe, itemId);
    recipe.ingredients.forEach(({ itemId: needed }) => assert.ok(Object.values(ItemId).includes(needed), needed));
  });
  assert.deepEqual(listWorn(fullDiver()), DIVING_GEAR);
});

test('o fôlego só diminui embaixo da água, e volta na superfície', () => {
  const dry = placedAt(freeDiver(), BEACH, 57, 29);
  assert.equal(readAir(dry), null);
  assert.equal(breathe(dry, GAME_MINUTE), dry.sea);
  const wet = spend(underwater(freeDiver(), BREATH), 20 * GAME_MINUTE);
  assert.ok(wet.sea.breath < 1 && wet.sea.breath > 0.5);
  const rested = spend({ ...wet, location: dry.location }, 10 * GAME_MINUTE);
  assert.equal(rested.sea.breath, 1);
});

test('o ar passa junto com o tempo do jogo', () => {
  const start = underwater(freeDiver(), BREATH);
  assert.ok(passTime(start, 10 * GAME_MINUTE).sea.breath < 1);
});

test('o cilindro dura bem mais que o fôlego, e não enche sozinho', () => {
  const minutes = 30 * GAME_MINUTE;
  const breath = spend(underwater(fullDiver(), BREATH), minutes).sea.breath;
  const used = spend(underwater(fullDiver(), TANK), minutes);
  assert.ok(1 - used.sea.tank < (1 - breath) / 4);
  const floating = placedAt(used, RegionId.OPEN_SEA, 60, 40);
  assert.equal(spend(floating, 60 * GAME_MINUTE).sea.tank, used.sea.tank);
});

test('os avisos vêm em degraus e em palavras, para fôlego e para cilindro', () => {
  assert.deepEqual([1, 0.5, 0.28, 0.12, 0].map(airLevelOf), [AirLevel.GOOD, AirLevel.HALF, AirLevel.LOW, AirLevel.LAST, AirLevel.NONE]);
  [BREATH, TANK].forEach((source) => {
    const said = [AirLevel.HALF, AirLevel.LOW, AirLevel.LAST].map((level) => describeAirWarning({ source, level }));
    assert.equal(new Set(said).size, 3);
    said.forEach((text) => assert.ok(text.length > 10));
    assert.equal(describeAirWarning({ source, level: AirLevel.GOOD }), null);
  });
  assert.equal(isOutOfAir(spend(underwater(freeDiver(), BREATH), 999 * GAME_MINUTE)), true);
});
