import assert from 'node:assert/strict';
import { test } from 'node:test';
import { FOODS } from '../src/domain/foods.js';
import { ConversationAction, resolveConversation } from '../src/domain/conversation.js';
import { createDining, orderMeal } from '../src/domain/dining/orders.js';
import { DINING_PLACES, findDiningPlaces } from '../src/domain/dining/diningPlaces.js';
import { SEATS, chooseSeat } from '../src/domain/dining/seats.js';
import { createGameState } from '../src/domain/gameState.js';
import { InteractionKind, resolveInteraction } from '../src/domain/interaction.js';
import { countItem, createInventory } from '../src/domain/inventory.js';
import { ItemId } from '../src/domain/items.js';
import { isStandable, tilesUnderFeet } from '../src/domain/location.js';
import { TapKind, resolveTap } from '../src/domain/tapTarget.js';
import { NpcId } from '../src/domain/npcs.js';
import { Prop } from '../src/domain/props.js';
import { RegionId } from '../src/domain/regionIds.js';
import { regionMapOf } from '../src/domain/regionMaps.js';
import { DiningPage } from '../src/dining/diningActions.js';
import { createDiningSession } from '../src/dining/diningSession.js';
import { createMealSession } from '../src/dining/mealSession.js';
import { createGameStore } from '../src/gameStore.js';

const { SOUP } = ItemId;
const guest = (changes = {}) => ({
  ...createGameState(),
  clock: { day: 1, minutes: 12 * 60 },
  needs: { satiety: 40, hydration: 40 },
  stamina: 40,
  metNpcs: [NpcId.AMORA],
  ...changes,
});

const setUp = (state = guest(), companions = [NpcId.AMORA]) => {
  const store = createGameStore(state);
  const seen = { views: [], served: 0, talks: 0 };
  const session = createDiningSession({
    store,
    render: (view) => seen.views.push(view),
    resolveScene: () => ({ regionId: RegionId.CANTINA, companions }),
    onServed: () => (seen.served += 1),
    onTalk: () => (seen.talks += 1),
  });
  const view = () => seen.views.at(-1);
  const find = (pattern) => view().options.find(({ label }) => pattern.test(label));
  const pick = (pattern) => session.choose(view().options.findIndex(({ label }) => pattern.test(label)));
  return { store, session, seen, view, find, pick };
};

const economyOf = ({ economy, needs, stamina, inventory, dining }) => ({ economy, needs, stamina, inventory, dining });

test('o balcão oferece cardápio, pedido, conversa e volta', () => {
  const { session, view, seen, pick, find } = setUp();
  session.open();
  assert.equal(view().page, DiningPage.HOME);
  [/Consultar o cardápio/, /Fazer um pedido/, /Conversar/, /Voltar/].forEach((label) => assert.ok(find(label), label));
  pick(/Conversar/);
  assert.equal(seen.talks, 1);
  assert.equal(session.isOpen(), false);
});

test('sem a Dona Amora por perto, dá para pedir, mas não para conversar com ela', () => {
  const { session, find } = setUp(guest(), []);
  session.open();
  assert.equal(find(/Conversar/), undefined);
  assert.ok(find(/Fazer um pedido/));
});

test('olhar, escolher e cancelar não muda moedas, necessidades nem mochila', () => {
  const { store, session, pick, seen } = setUp();
  const before = economyOf(store.state);
  session.open();
  pick(/Fazer um pedido/);
  pick(/Sopa da casa/);
  pick(/Voltar/);
  session.close();
  assert.deepEqual(economyOf(store.state), before);
  assert.equal(seen.served, 0);
});

test('o pedido mostra só o que está servido; o cardápio mostra tudo, com o motivo', () => {
  const { session, view, pick, find } = setUp();
  session.open(DiningPage.ORDER);
  assert.equal(find(/Bolinho/), undefined);
  session.open(DiningPage.MENU);
  assert.match(find(/Bolinho/).detail, /café da manhã e no lanche/);
  assert.match(find(/Caldo de inverno/).detail, /inverno/);
  assert.equal(find(/Caldo de inverno/).isAvailable, false);
  assert.match(find(/Sopa da casa/).detail, /Saciedade\s\+28/);
  pick(/Sopa da casa/);
  assert.equal(view().page, DiningPage.DISH);
  assert.deepEqual(view().recovery.map(({ from, to }) => [from, to]), [[40, 68], [40, 54], [40, 50]]);
});

test('comer aqui paga, fecha o cardápio e serve a mesa uma só vez', () => {
  const { store, session, seen, pick } = setUp();
  session.open(DiningPage.ORDER);
  pick(/Sopa da casa/);
  pick(/Comer aqui/);
  session.confirm();
  session.choose(0);
  assert.equal(seen.served, 1);
  assert.deepEqual(store.state.dining.order, { itemId: SOUP });
  assert.equal(store.state.economy.balance, 8);
  assert.equal(session.isOpen(), false);
});

test('para viagem guarda na mochila e mostra o recibo antes de qualquer outra compra', () => {
  const { store, session, view, pick } = setUp();
  session.open(DiningPage.ORDER);
  pick(/Sopa da casa/);
  pick(/viagem/);
  assert.equal(view().page, DiningPage.PACKED);
  assert.equal(countItem(store.state.inventory, SOUP), 1);
  assert.ok(!view().options.some(({ price }) => price !== undefined));
});

test('sem moedas ou sem espaço, a opção explica e insistir não muda nada', () => {
  const full = createInventory(24, Array(24).fill({ itemId: ItemId.FIBER, quantity: 1 }));
  const { store, session, view, find, pick } = setUp(guest({ inventory: full }));
  session.open(DiningPage.ORDER);
  pick(/Peixada/);
  assert.match(find(/Comer aqui/).detail, /Faltam 5 moedas/);
  pick(/Comer aqui/);
  assert.equal(view().isError, true);
  pick(/Voltar/);
  pick(/Sopa/);
  assert.match(find(/viagem/).detail, /mochila está cheia/);
  const before = economyOf(store.state);
  pick(/viagem/);
  assert.deepEqual(economyOf(store.state), before);
});

test('fechada, a cantina diz quando abre e não aceita pedidos', () => {
  const { session, view, find } = setUp(guest({ clock: { day: 1, minutes: 23 * 60 } }), []);
  session.open();
  assert.match(view().text, /abre amanhã às 06:00/);
  assert.equal(find(/Fazer um pedido/), undefined);
});

test('na cantina, a Dona Amora também abre o cardápio e recebe pedidos', () => {
  const actionsAt = (regionId, state = guest()) =>
    resolveConversation(state, NpcId.AMORA, { regionId }).options.map(({ action }) => action.type);
  assert.ok(actionsAt(RegionId.CANTINA).includes(ConversationAction.OPEN_MENU));
  assert.ok(actionsAt(RegionId.CANTINA).includes(ConversationAction.ORDER_MEAL));
  assert.ok(!actionsAt(RegionId.VILLAGE).includes(ConversationAction.OPEN_MENU));
});

const eat = (state) => {
  const store = createGameStore(state);
  const timers = [];
  const calls = [];
  const note = (name) => (details) => calls.push([name, details?.itemId]);
  const meal = createMealSession({
    store,
    delay: (_ms, run) => {
      const timer = { run, remove: () => (timer.run = () => {}) };
      timers.push(timer);
      return timer;
    },
    stage: { serve: note('serve'), taste: note('taste'), clear: note('clear') },
    onDone: note('done'),
  });
  return { store, meal, calls, tick: () => timers.splice(0).forEach(({ run }) => run()) };
};

test('a refeição serve, espera e só então recupera, uma única vez', () => {
  const { store, meal, calls, tick } = eat(orderMeal(guest(), SOUP).state);
  meal.start();
  meal.start();
  meal.confirm();
  assert.equal(store.state.needs.satiety, 40);
  tick();
  assert.equal(meal.isOpen(), true);
  tick();
  meal.confirm();
  tick();
  assert.equal(store.state.needs.satiety, 40 + FOODS[SOUP].satiety);
  assert.deepEqual(store.state.dining, createDining());
  assert.deepEqual(calls.map(([name]) => name), ['serve', 'taste', 'clear', 'done']);
});

test('interromper no meio mantém o prato pago, que recomeça depois', () => {
  const { store, meal, tick } = eat(orderMeal(guest(), SOUP).state);
  meal.start();
  tick();
  meal.interrupt();
  tick();
  assert.equal(store.state.needs.satiety, 40);
  assert.deepEqual(store.state.dining.order, { itemId: SOUP });
  assert.equal(meal.isOpen(), false);
  meal.start();
  tick();
  tick();
  assert.equal(store.state.needs.satiety, 68);
});

test('sem pedido, a mesa não serve nada', () => {
  const { meal, calls } = eat(guest());
  meal.start();
  assert.equal(meal.isOpen(), false);
  assert.deepEqual(calls, []);
});

test('o cardápio fica no quadro e no balcão, ao alcance de teclado e toque', () => {
  const map = regionMapOf(RegionId.CANTINA);
  assert.deepEqual(findDiningPlaces(RegionId.FARM), []);
  DINING_PLACES.forEach((place) => {
    assert.ok(map.props.some(({ type, column, row }) => type === place.prop && column === place.column && row === place.row), place.label);
    const interaction = resolveInteraction({ x: place.x, y: place.y + 8 }, { menus: [place] });
    assert.equal(interaction.kind, InteractionKind.MENU);
    const tap = resolveTap({
      point: { x: place.x, y: place.y },
      position: { x: place.x, y: place.y + 8 },
      tile: { column: place.column, row: place.row + 1 },
      places: { menus: [place] },
      props: map.props,
    });
    assert.equal(tap.kind, TapKind.INTERACT);
  });
});

test('cada lugar à mesa tem banco, prato na mesa e chão livre ao lado', () => {
  const map = regionMapOf(RegionId.CANTINA);
  SEATS.forEach(({ column, row, plate, stand }) => {
    assert.ok(map.props.some((prop) => prop.type === Prop.STOOL && prop.column === column && prop.row === row));
    assert.equal(Math.abs(plate.column - column), 1);
    assert.equal(plate.row, row);
    assert.equal(isStandable(map, stand), true);
    assert.deepEqual(tilesUnderFeet(stand), [{ column, row: row + 1 }]);
  });
  const position = { x: 11.5 * 16, y: 15.5 * 16 };
  const nearest = chooseSeat(position, []);
  const taken = chooseSeat(position, [{ x: (nearest.column + 0.5) * 16, y: (nearest.row + 0.5) * 16 }]);
  assert.notEqual(nearest, taken);
  const crowd = SEATS.map(({ column, row }) => ({ x: column * 16, y: row * 16 }));
  assert.ok(SEATS.includes(chooseSeat(position, crowd)));
});
