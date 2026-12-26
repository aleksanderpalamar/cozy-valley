import assert from 'node:assert/strict';
import { test } from 'node:test';
import { createEconomy, sellPriceOf } from '../src/domain/commerce.js';
import { UseKind, consumeAt, useKindOf } from '../src/domain/consume.js';
import { DISHES, Course } from '../src/domain/dining/dishes.js';
import { MealTime, mealTimeOf } from '../src/domain/dining/mealTimes.js';
import { dishOfTheDay, isServed, listMenu, priceOf } from '../src/domain/dining/menu.js';
import { createDining, enjoyOrder, orderMeal, takeMeal } from '../src/domain/dining/orders.js';
import { FailureReason } from '../src/domain/failureReason.js';
import { FOODS } from '../src/domain/foods.js';
import { createGameState } from '../src/domain/gameState.js';
import { countItem, createInventory } from '../src/domain/inventory.js';
import { ItemId } from '../src/domain/items.js';
import { RECIPES } from '../src/domain/recipes.js';
import { SEASON_DAYS, Season, seasonOf } from '../src/domain/time/calendar.js';

const { SOUP, HERB_TEA, JAM, WINTER_BROTH, FISH_STEW } = ItemId;
const SEASON_ORDER = [Season.SPRING, Season.SUMMER, Season.AUTUMN, Season.WINTER];
const at = (hour, day = 1) => ({ day, minutes: hour * 60 });
const inSeason = (season) => 1 + SEASON_ORDER.indexOf(season) * SEASON_DAYS;
const guest = (changes = {}) => ({
  ...createGameState(),
  clock: at(12),
  needs: { satiety: 40, hydration: 40 },
  stamina: 40,
  ...changes,
});
const withCoins = (state, balance) => ({ ...state, economy: { ...state.economy, balance } });

test('todo prato do cardápio é um alimento do catálogo, com ingredientes e preço', () => {
  Object.entries(DISHES).forEach(([itemId, { price, ingredients, course }]) => {
    assert.ok(itemId in FOODS, itemId);
    assert.ok(Number.isInteger(price) && price > 0, itemId);
    assert.ok(ingredients.length > 0 && ingredients.every((id) => Object.values(ItemId).includes(id)), itemId);
    assert.ok(Object.values(Course).includes(course), itemId);
  });
  [JAM, WINTER_BROTH].forEach((itemId) => {
    const recipe = Object.values(RECIPES).find(({ product }) => product.itemId === itemId);
    assert.deepEqual(
      [...DISHES[itemId].ingredients].sort(),
      recipe.ingredients.map((entry) => entry.itemId).sort(),
    );
  });
});

test('a cada hora aberta de cada estação há sopa e chá que cabem nas primeiras moedas', () => {
  SEASON_ORDER.forEach((season) => {
    for (let hour = 6; hour < 22; hour += 0.5) {
      const state = guest({ clock: at(hour, inSeason(season)) });
      assert.equal(seasonOf(state), season);
      assert.equal(isServed(state, SOUP) && isServed(state, HERB_TEA), true);
    }
  });
  assert.ok(DISHES[SOUP].price + DISHES[HERB_TEA].price <= createEconomy().balance);
});

test('o horário divide o dia em café, almoço, lanche e jantar', () => {
  const names = [5, 6, 10.9, 11, 15, 18, 21.9, 22].map((hour) => mealTimeOf(at(hour)));
  const { BREAKFAST, LUNCH, SNACK, DINNER } = MealTime;
  assert.deepEqual(names, [null, BREAKFAST, BREAKFAST, LUNCH, SNACK, DINNER, DINNER, null]);
  const served = (hour) => listMenu(guest({ clock: at(hour) })).filter((entry) => entry.isServed);
  assert.notDeepEqual(served(8), served(19));
});

test('cada estação tem prato e bebida próprios, previsíveis pelo calendário', () => {
  const menus = SEASON_ORDER.map((season) => {
    const state = guest({ clock: at(12, inSeason(season)) });
    const special = listMenu(state).filter((entry) => entry.isServed && entry.isSeasonal);
    assert.ok(special.some(({ course }) => course === Course.MEAL), season);
    assert.ok(special.some(({ course }) => course === Course.DRINK), season);
    return special.map(({ itemId }) => itemId).join();
  });
  assert.equal(new Set(menus).size, 4);
});

test('o prato do dia se reveza, vale o dia inteiro e custa menos', () => {
  const days = [1, 2, 3, 4].map((day) => dishOfTheDay(at(8, day)));
  assert.equal(new Set(days).size, 3);
  assert.equal(days[0], days[3]);
  const morning = guest({ clock: at(7) });
  assert.equal(isServed(morning, days[0]), true);
  assert.ok(priceOf(morning, days[0]) < DISHES[days[0]].price);
});

test('comprar na cantina para revender nunca dá lucro', () => {
  for (let day = 1; day <= 4 * SEASON_DAYS; day += 1) {
    const state = guest({ clock: at(12, day) });
    Object.keys(DISHES).forEach((itemId) =>
      assert.ok(priceOf(state, itemId) >= (sellPriceOf(state, itemId) ?? 0), `${itemId} no dia ${day}`),
    );
  }
});

test('comer fora custa mais por ponto recuperado do que o pão da loja', () => {
  const worth = (itemId) => Object.values(FOODS[itemId]).reduce((sum, value) => sum + value, 0);
  const bread = createEconomy().buyPrices[ItemId.BREAD] / worth(ItemId.BREAD);
  Object.entries(DISHES)
    .filter(([, { course }]) => course === Course.MEAL)
    .forEach(([itemId, { price }]) => assert.ok((price * 0.8) / worth(itemId) >= bread * 0.9, itemId));
});

test('pedir paga uma vez e guarda o prato; comer usa os valores do alimento, uma vez', () => {
  const state = guest();
  const ordered = orderMeal(state, SOUP);
  assert.equal(ordered.ok, true);
  assert.equal(ordered.state.economy.balance, state.economy.balance - ordered.price);
  assert.deepEqual(ordered.state.needs, state.needs);
  assert.equal(orderMeal(ordered.state, SOUP).reason, FailureReason.ORDER_WAITING);

  const eaten = enjoyOrder(ordered.state);
  assert.deepEqual(eaten.gains, FOODS[SOUP]);
  assert.deepEqual(eaten.state.dining, createDining());
  assert.equal(eaten.state.economy.balance, ordered.state.economy.balance);
  assert.equal(enjoyOrder(eaten.state).reason, FailureReason.NO_ORDER);
});

test('a refeição nunca passa do limite', () => {
  const { state } = orderMeal(guest({ needs: { satiety: 95, hydration: 40 }, stamina: 99 }), SOUP);
  const eaten = enjoyOrder(state).state;
  assert.deepEqual([eaten.needs.satiety, eaten.stamina], [100, 100]);
});

test('recusas não cobram nem mudam nada', () => {
  const satisfied = guest({ needs: { satiety: 100, hydration: 100 }, stamina: 100 });
  const cases = [
    [guest(), 'constructor', FailureReason.NOT_FOR_SALE],
    [guest(), undefined, FailureReason.NOT_FOR_SALE],
    [guest(), ItemId.TURNIP, FailureReason.NOT_FOR_SALE],
    [guest({ clock: at(22) }), SOUP, FailureReason.CANTINA_CLOSED],
    [guest(), WINTER_BROTH, FailureReason.SERVED_IN_SEASON],
    [guest({ clock: at(12) }), ItemId.MUFFIN, FailureReason.SERVED_LATER],
    [withCoins(guest(), 3), SOUP, FailureReason.NOT_ENOUGH_COINS],
  ];
  cases.forEach(([state, itemId, reason]) =>
    [orderMeal, takeMeal].forEach((buy) => {
      const result = buy(state, itemId);
      assert.equal(result.reason, reason, String(itemId));
      assert.equal(result.state, undefined);
    }),
  );
  assert.equal(orderMeal(satisfied, SOUP).reason, FailureReason.NOT_HUNGRY);
  assert.equal(takeMeal(satisfied, SOUP).ok, true);
});

test('para viagem respeita espaço, pilha e peso', () => {
  const taken = takeMeal(guest(), SOUP);
  assert.equal(countItem(taken.state.inventory, SOUP), 1);
  assert.equal(taken.state.dining.order, null);
  const again = takeMeal(withCoins(taken.state, 50), SOUP).state;
  assert.equal(again.inventory.filter((slot) => slot?.itemId === SOUP).length, 1);

  const full = createInventory(24, Array(24).fill({ itemId: ItemId.FIBER, quantity: 1 }));
  assert.equal(takeMeal(guest({ inventory: full }), SOUP).reason, FailureReason.INVENTORY_FULL);
  const heavy = createInventory(24, [{ itemId: ItemId.STONE, quantity: 60 }]);
  assert.equal(takeMeal(guest({ inventory: heavy }), SOUP).reason, FailureReason.TOO_HEAVY);
});

test('um prato já pago pode ser comido mesmo depois de a cozinha fechar', () => {
  const paid = orderMeal(guest(), SOUP).state;
  const late = enjoyOrder({ ...paid, clock: at(23) });
  assert.equal(late.ok, true);
  assert.equal(late.state.dining.order, null);
});

test('a bebida para viagem se bebe, e o prato se come, com os mesmos valores da cantina', () => {
  assert.equal(useKindOf(HERB_TEA), UseKind.DRINK);
  assert.equal(useKindOf(FISH_STEW), UseKind.EAT);
  const bag = guest({ inventory: createInventory(24, [{ itemId: HERB_TEA, quantity: 1 }]) });
  const result = consumeAt(bag, 0);
  assert.deepEqual([result.kind, result.gains], [UseKind.DRINK, FOODS[HERB_TEA]]);
  assert.equal(countItem(result.state.inventory, HERB_TEA), 0);
});
