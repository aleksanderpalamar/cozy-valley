import assert from 'node:assert/strict';
import { test } from 'node:test';
import { BagPage, createBagSession } from '../src/bag/bagSession.js';
import { UseKind, consumeAt, describeUse } from '../src/domain/consume.js';
import { cook, resolveIngredients } from '../src/domain/cooking/cook.js';
import { COOKBOOK } from '../src/domain/cooking/cookbook.js';
import { needsCooking } from '../src/domain/cooking/rawFoods.js';
import { cookingLevelOf, knowsDish, nextLevelOf } from '../src/domain/cooking/skill.js';
import { UPSET_COST } from '../src/domain/cooking/upset.js';
import { FailureReason } from '../src/domain/failureReason.js';
import { FOODS } from '../src/domain/foods.js';
import { FixtureId, findFixtures } from '../src/domain/fixtures.js';
import { countItem, createInventory } from '../src/domain/inventory.js';
import { createGameState } from '../src/domain/gameState.js';
import { ItemId } from '../src/domain/items.js';
import { RegionId } from '../src/domain/regionIds.js';
import { createRawCaution } from '../src/eating/rawCaution.js';
import { createGameStore } from '../src/gameStore.js';
import { captureSaveData } from '../src/saves/saveData.js';
import { SAVE_MIGRATIONS } from '../src/saves/saveMigrations.js';
import { findSaveIssues } from '../src/saves/saveSchema.js';
import { mapAsItStarts } from './support/homeScenario.js';

const UNLUCKY = 0;
const LUCKY = 0.99;
const EXPERT = 99;
const { EGG, SOUP, RADISH, TURNIP, GRILLED_FISH, MOON_RAY, DEW_MINNOW, EGG_TOAST } = ItemId;

const stack = (itemId, quantity = 1) => ({ itemId, quantity });
const cookWith = (items, dishes = 0) => ({
  ...createGameState(),
  inventory: createInventory(24, items),
  needs: { satiety: 30, hydration: 40 },
  stamina: 50,
  cooking: { dishes },
});

test('todo prato que se cozinha alimenta e já não pede fogo', () => {
  Object.keys(COOKBOOK).forEach((dishId) => {
    assert.ok(dishId in FOODS, dishId);
    assert.equal(needsCooking(dishId), false, dishId);
  });
});

test('todo alimento que pede preparo entra em alguma receita do primeiro nível', () => {
  const beginner = Object.values(COOKBOOK).filter(({ level }) => level === 1);
  const usable = beginner.flatMap(({ ingredients }) =>
    ingredients.flatMap(({ choices, itemId }) => choices ?? [itemId]),
  );
  Object.keys(FOODS).filter(needsCooking).forEach((itemId) => assert.ok(usable.includes(itemId), itemId));
});

test('cozinhar gasta os ingredientes, entrega o prato e conta para a habilidade', () => {
  const result = cook(cookWith([stack(RADISH, 2), stack(TURNIP)]), SOUP);
  assert.equal(result.ok, true);
  assert.equal(countItem(result.state.inventory, SOUP), COOKBOOK[SOUP].servings);
  assert.equal(countItem(result.state.inventory, RADISH), 1);
  assert.equal(countItem(result.state.inventory, TURNIP), 0);
  assert.equal(result.state.cooking.dishes, 1);
});

test('sem ingrediente ou sem saber a receita, nada muda', () => {
  assert.equal(cook(cookWith([]), SOUP).reason, FailureReason.MISSING_INGREDIENTS);
  const pantry = [stack(ItemId.BREAD), stack(EGG)];
  assert.equal(cook(cookWith(pantry), EGG_TOAST).reason, FailureReason.UNKNOWN_RECIPE);
  assert.equal(cook(cookWith(pantry, 3), EGG_TOAST).ok, true);
  assert.equal(cook(cookWith(pantry), 'pedra').reason, FailureReason.UNKNOWN_RECIPE);
});

test('a prática sobe o nível e ensina receitas novas', () => {
  assert.equal(cookingLevelOf(cookWith([])), 1);
  const { state, learned } = cook(cookWith([stack(EGG)], 2), ItemId.BOILED_EGG);
  assert.equal(cookingLevelOf(state), 2);
  assert.ok(learned.includes(EGG_TOAST));
  assert.ok(learned.every((dishId) => knowsDish(state, dishId)));
  const expert = cookWith([], EXPERT);
  assert.equal(nextLevelOf(expert), null);
  assert.ok(Object.keys(COOKBOOK).every((dishId) => knowsDish(expert, dishId)));
});

test('o peixe assado usa o peixe de menor valor primeiro', () => {
  const state = cookWith([stack(MOON_RAY), stack(DEW_MINNOW)]);
  assert.deepEqual(resolveIngredients(state, GRILLED_FISH), [stack(DEW_MINNOW)]);
  const { inventory } = cook(state, GRILLED_FISH).state;
  assert.equal(countItem(inventory, MOON_RAY), 1);
});

test('comer cru é permitido, e às vezes faz mal', () => {
  const state = cookWith([stack(EGG, 2)]);
  const fine = consumeAt(state, 0, LUCKY);
  assert.equal(fine.isUpset, undefined);
  assert.equal(fine.state.stamina, 50 + FOODS[EGG].stamina);
  const upset = consumeAt(state, 0, UNLUCKY);
  assert.equal(upset.isUpset, true);
  assert.equal(upset.state.stamina, 50 + FOODS[EGG].stamina - UPSET_COST.stamina);
  assert.equal(upset.state.needs.hydration, 40 - UPSET_COST.hydration);
  assert.equal(countItem(upset.state.inventory, EGG), 1);
  assert.deepEqual(describeUse(state, 0), { kind: UseKind.EAT, gains: fine.gains, isRaw: true });
});

test('o mal-estar nunca zera a energia, e comida pronta não traz risco', () => {
  const weak = { ...cookWith([stack(EGG)]), stamina: 2, needs: { satiety: 30, hydration: 4 } };
  const { stamina, needs } = consumeAt(weak, 0, UNLUCKY).state;
  assert.equal(stamina, 2 + FOODS[EGG].stamina);
  assert.ok(stamina < UPSET_COST.floor);
  assert.equal(needs.hydration, 4);
  assert.equal(consumeAt(cookWith([stack(SOUP)]), 0, UNLUCKY).isUpset, undefined);
  assert.equal(consumeAt(cookWith([stack(TURNIP)]), 0, UNLUCKY).isUpset, undefined);
});

test('o aviso aparece antes, vale para um alimento e expira', () => {
  let time = 0;
  const caution = createRawCaution({ now: () => time });
  assert.equal(caution.stops(SOUP), false);
  assert.equal(caution.stops(EGG), true);
  assert.equal(caution.stops(DEW_MINNOW), true);
  assert.equal(caution.stops(DEW_MINNOW), false);
  assert.equal(caution.stops(EGG), true);
  time = 60_000;
  assert.equal(caution.stops(EGG), true);
});

const openBag = (state) => {
  const store = createGameStore(state);
  let view = null;
  const session = createBagSession({
    store,
    regionId: RegionId.HOME,
    render: (next) => {
      view = next;
    },
    onBuild: () => {},
    rollLuck: () => LUCKY,
  });
  return { store, session, view: () => view };
};

test('na mochila, o primeiro toque avisa e o segundo come', () => {
  const { store, session, view } = openBag(cookWith([stack(EGG, 2)]));
  session.open(BagPage.ITEMS);
  const before = store.state;
  session.eat();
  assert.equal(store.state, before);
  assert.match(view().text, /pode fazer mal/);
  session.eat();
  assert.equal(countItem(store.state.inventory, EGG), 1);
  assert.match(view().text, /mesmo sem cozinhar/);
});

test('o fogão mostra o que se sabe, o que falta aprender e cozinha', () => {
  const { store, session, view } = openBag(cookWith([stack(EGG)], 2));
  session.open(BagPage.COOK);
  const find = (itemId) => view().options.findIndex((option) => option.itemId === itemId);
  assert.match(view().text, /Cozinha nível 1/);
  assert.match(view().options[find(EGG_TOAST)].detail, /mais 1 prato/);
  assert.equal(view().options[find(EGG_TOAST)].isAvailable, false);
  assert.equal(view().options[find(GRILLED_FISH)].ingredients[0].name, 'Qualquer peixe');
  session.choose(find(ItemId.BOILED_EGG));
  assert.equal(countItem(store.state.inventory, ItemId.BOILED_EGG), 1);
  assert.match(view().text, /Você aprendeu: .*Pão com ovo/);
});

test('a casa tem um fogão só, e quem está na porta chega até ele', () => {
  const [stove, ...others] = findFixtures(mapAsItStarts(RegionId.HOME), RegionId.HOME).filter(
    ({ fixtureId }) => fixtureId === FixtureId.STOVE,
  );
  assert.equal(others.length, 0);
  const { solid } = mapAsItStarts(RegionId.HOME);
  assert.equal(solid[stove.row][stove.column], true);
  assert.equal(solid[stove.row + 1][stove.column], false);
  const cantina = findFixtures(mapAsItStarts(RegionId.CANTINA), RegionId.CANTINA);
  assert.ok(cantina.every(({ fixtureId }) => fixtureId !== FixtureId.STOVE));
});

test('partidas antigas começam a aprender do zero, e o save recusa contas inválidas', () => {
  assert.deepEqual(SAVE_MIGRATIONS[25]({ stamina: 3 }), { stamina: 3, cooking: { dishes: 0 } });
  const data = captureSaveData(createGameState());
  assert.deepEqual(findSaveIssues(data), []);
  assert.deepEqual(findSaveIssues({ ...data, cooking: { dishes: -1 } }), ['cooking']);
});
