import assert from 'node:assert/strict';
import { test } from 'node:test';
import { CAVE_LEVELS, DEEP_LEVEL_IDS } from '../src/domain/cave/caveLevels.js';
import { DEPOSITS, isIdentified } from '../src/domain/cave/deposits.js';
import { createEconomy } from '../src/domain/commerce.js';
import { FailureReason } from '../src/domain/failureReason.js';
import { createGameState } from '../src/domain/gameState.js';
import { HARVESTABLES, strikeNode } from '../src/domain/harvesting.js';
import { addItem, countItem } from '../src/domain/inventory.js';
import { ITEM_WEIGHTS } from '../src/domain/itemWeights.js';
import { ItemId } from '../src/domain/items.js';
import { advanceLand, resolveLand } from '../src/domain/land.js';
import { learn } from '../src/domain/library/learning.js';
import { LessonId } from '../src/domain/library/libraryIds.js';
import { LESSONS } from '../src/domain/library/lessons.js';
import { Prop } from '../src/domain/props.js';
import { RECIPES } from '../src/domain/recipes.js';
import { regionMapOf } from '../src/domain/regionMaps.js';
import { RegionId } from '../src/domain/regions.js';
import { STRUCTURES } from '../src/domain/structures.js';
import { tileKey } from '../src/domain/tiles.js';
import { GAME_HOUR } from '../src/domain/time/timeConfig.js';
import { captureSaveData, restoreGameState } from '../src/saves/saveData.js';

const DAY = 24 * GAME_HOUR;
const { sellPrices } = createEconomy();
const veins = Object.entries(DEPOSITS).filter(([, { yields }]) => yields.length > 0);
const minerals = [...new Set(veins.flatMap(([, { yields }]) => yields.map(({ itemId }) => itemId)))];
const everyLesson = Object.values(LessonId);
const scholar = () => everyLesson.reduce(learn, createGameState());
const propsOf = (regionId, type) => regionMapOf(regionId).props.filter((prop) => prop.type === type);
const homeOf = (type) => CAVE_LEVELS.find(({ regionId }) => propsOf(regionId, type).length > 0).regionId;
const strike = (state, type, strikes, itemId = ItemId.PICKAXE) => {
  const regionId = homeOf(type);
  const [target] = propsOf(regionId, type);
  const map = resolveLand(regionMapOf(regionId), regionId, state);
  return { regionId, target, result: strikeNode(state, { regionId, map, target, itemId, strikes }) };
};
const valueOf = ({ yields }) => yields.reduce((sum, { itemId, quantity }) => sum + sellPrices[itemId] * quantity, 0);

test('cada mineral aparece na profundidade combinada', () => {
  const levelsWith = (type) => CAVE_LEVELS.filter(({ regionId }) => propsOf(regionId, type).length > 0).map(({ number }) => number);
  assert.equal(levelsWith(Prop.IRON_VEIN)[0], 2);
  assert.equal(levelsWith(Prop.QUARTZ_VEIN)[0], 2);
  assert.deepEqual(levelsWith(Prop.AMETHYST_VEIN), [3]);
  assert.equal(levelsWith(Prop.ROSE_QUARTZ_VEIN)[0], 3);
  assert.equal(levelsWith(Prop.SILVER_VEIN)[0], 4);
  assert.deepEqual(levelsWith(Prop.TOURMALINE_VEIN), [4]);
  assert.deepEqual(levelsWith(Prop.GOLD_VEIN), [5]);
  assert.deepEqual(levelsWith(Prop.TOPAZ_VEIN), [5]);
  assert.ok(levelsWith(Prop.ORE).includes(2) && levelsWith(Prop.ROCK).includes(2));
});

test('quanto mais fundo e raro, mais golpes e mais tempo para voltar', () => {
  const order = [Prop.IRON_VEIN, Prop.AMETHYST_VEIN, Prop.SILVER_VEIN, Prop.GOLD_VEIN];
  order.slice(1).forEach((type, index) => {
    assert.ok(DEPOSITS[type].strikes >= DEPOSITS[order[index]].strikes, type);
    assert.ok(DEPOSITS[type].renewalMs >= DEPOSITS[order[index]].renewalMs, type);
  });
  assert.ok(DEPOSITS[Prop.IRON_VEIN].strikes > HARVESTABLES[Prop.ORE].strikes);
});

test('cobre e pedra continuam livres; os minerais novos pedem leitura e nada se perde na recusa', () => {
  const state = createGameState();
  assert.equal(strike(state, Prop.ORE, 9).result.ok, true);
  assert.equal(strike(state, Prop.ROCK, 9).result.ok, true);
  assert.equal(strike(state, Prop.RUBBLE, 9).result.ok, true);
  veins.forEach(([type, { lessonId }]) => {
    assert.equal(isIdentified(state, type), false);
    assert.deepEqual(strike(state, type, 9).result, { ok: false, reason: FailureReason.NEEDS_LESSON, lessonId });
    const { result } = strike(scholar(), type, 9);
    result.yields.forEach(({ itemId, quantity }) => assert.equal(countItem(result.state.inventory, itemId), quantity));
  });
  assert.equal(isIdentified(state, Prop.ORE), true);
  assert.equal(strike(scholar(), Prop.IRON_VEIN, 0, ItemId.AXE).result.reason, FailureReason.NEEDS_PICKAXE);
});

test('as lições da mineração seguem uma ordem, da mais simples à mais rara', () => {
  assert.deepEqual(LESSONS[LessonId.MINERALS].requires, []);
  assert.deepEqual(LESSONS[LessonId.CRYSTALS].requires, [LessonId.MINERALS]);
  assert.deepEqual(LESSONS[LessonId.METAL_VEINS].requires, [LessonId.MINERALS]);
});

test('um depósito só volta depois dos dias dele: nem ao recarregar, nem ao sair e entrar', () => {
  veins.forEach(([type, { renewalMs }]) => {
    const { regionId, target, result } = strike(scholar(), type, 99);
    const stands = (state) => resolveLand(regionMapOf(regionId), regionId, state).props.some((prop) => tileKey(prop) === tileKey(target));
    const reloaded = restoreGameState(JSON.parse(JSON.stringify(captureSaveData(result.state))));
    assert.deepEqual(reloaded.land, result.state.land, type);
    assert.equal(stands(reloaded), false, type);
    const after = (ms) => ({ ...reloaded, land: advanceLand(reloaded.land, ms) });
    assert.equal(renewalMs % DAY, 0, type);
    assert.equal(stands(after(renewalMs - 1)), false, type);
    assert.equal(stands(after(renewalMs)), true, type);
  });
});

test('uma passagem aberta fica aberta para sempre e não rende nada', () => {
  const { regionId, target, result } = strike(createGameState(), Prop.RUBBLE, 99);
  assert.deepEqual(result.yields, []);
  const later = { ...result.state, land: advanceLand(result.state.land, 999 * DAY) };
  const { solid } = resolveLand(regionMapOf(regionId), regionId, later);
  assert.equal(solid[target.row][target.column], false);
});

test('cobre e pedra dos níveis novos voltam uma vez por dia, e os da entrada seguem no ritmo de sempre', () => {
  const clearedAt = (regionId) => {
    const [target] = propsOf(regionId, Prop.ORE);
    const state = createGameState();
    const { state: next } = strikeNode(state, { regionId, map: regionMapOf(regionId), target, itemId: ItemId.PICKAXE, strikes: 9 });
    return Object.values(next.land.cleared)[0];
  };
  assert.equal(clearedAt(RegionId.CAVE), 6 * GAME_HOUR);
  assert.equal(clearedAt(RegionId.CAVE_GALLERIES), DAY);
});

test('todo mineral tem peso, preço e pelo menos um uso', () => {
  const costs = [...Object.values(RECIPES).map(({ ingredients }) => ingredients), ...Object.values(STRUCTURES).map(({ materials }) => materials)];
  minerals.forEach((itemId) => {
    assert.ok(ITEM_WEIGHTS[itemId] > 0 && sellPrices[itemId] > 0, itemId);
    assert.ok(costs.flat().some((cost) => cost.itemId === itemId), itemId);
  });
});

test('a gruta rende, mas não desbanca a horta', () => {
  veins.forEach(([type, deposit]) => assert.ok(valueOf(deposit) / deposit.strikes <= 8, type));
  const perDay = (type, days) =>
    DEEP_LEVEL_IDS.reduce((sum, regionId) => sum + propsOf(regionId, type).length, 0) * valueOf(HARVESTABLES[type]) / days;
  const oldCave = [Prop.ORE, Prop.ROCK].reduce((sum, type) => sum + propsOf(RegionId.CAVE, type).length * valueOf(HARVESTABLES[type]) * 4, 0);
  const newVeins = veins.reduce((sum, [type, { renewalMs }]) => sum + perDay(type, renewalMs / DAY), 0);
  assert.ok(newVeins < oldCave * 1.2, `${newVeins} ${oldCave}`);
});

test('peças prontas valem um pouco mais do que o minério, nunca o dobro', () => {
  [ItemId.AMETHYST_PENDANT, ItemId.TOURMALINE_BROOCH, ItemId.GOLD_FILIGREE].forEach((itemId) => {
    const { ingredients } = Object.values(RECIPES).find(({ product }) => product.itemId === itemId);
    const cost = ingredients.reduce((sum, part) => sum + (sellPrices[part.itemId] ?? 0) * part.quantity, 0);
    assert.ok(sellPrices[itemId] > cost && sellPrices[itemId] <= cost * 1.25, itemId);
  });
});

test('com a mochila cheia o veio fica inteiro', () => {
  const full = scholar();
  const packed = { ...full, inventory: full.inventory.map((slot) => slot ?? { itemId: ItemId.FIBER, quantity: 99 }) };
  const { result } = strike(packed, Prop.GOLD_VEIN, 99);
  assert.equal(result.ok, false);
  assert.equal(addItem(packed.inventory, ItemId.GOLD_ORE, 1).ok, false);
});
