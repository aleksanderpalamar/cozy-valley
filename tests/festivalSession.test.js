import assert from 'node:assert/strict';
import { test } from 'node:test';
import { involvementIn } from '../src/domain/festival/editions.js';
import { ActivityId, FestivalId, Involvement, KEEPSAKE_STATION } from '../src/domain/festival/festivalIds.js';
import { FESTIVAL_MOMENTS } from '../src/domain/festival/festivalMoments.js';
import { FESTIVALS } from '../src/domain/festival/festivals.js';
import { GAMES } from '../src/domain/minigames/games.js';
import { countItem } from '../src/domain/inventory.js';
import { ItemId } from '../src/domain/items.js';
import { STATION_LABELS } from '../src/festival/stations/stations.js';
import { areFestivals } from '../src/saves/festivalSchema.js';
import { festivalDay } from './support/festivalScenario.js';
import { PARTY_HOUR, joinFestival } from './support/festivalParty.js';

const { FIRST_FLOWERS, SUN_ARRIVAL, HARVEST, LIGHTS } = FestivalId;

const listStationsOf = (festivalId) => [...FESTIVALS[festivalId].activities, KEEPSAKE_STATION];

test('toda estação tem nome, abre, e fecha sem deixar rastro nem mudar nada', () => {
  Object.keys(FESTIVALS).forEach((festivalId) =>
    listStationsOf(festivalId).forEach((stationId) => {
      const { store, session, view } = joinFestival(festivalId);
      const before = store.state;
      assert.ok(STATION_LABELS[stationId]);
      session.open(stationId);
      assert.ok(view().text.length > 0 && view().title.length > 0, stationId);
      session.close();
      assert.equal(session.isOpen(), false);
      assert.equal(store.state, before, stationId);
    }),
  );
});

test('fora da festa nenhuma estação abre', () => {
  const { session } = joinFestival(LIGHTS, { hour: 21 });
  session.open(ActivityId.DANCE);
  assert.equal(session.isOpen(), false);
});

test('um minijogo guarda o rascunho, volta de onde parou e fica pronto uma vez', () => {
  const { store, session, pick, view, seen } = joinFestival(FIRST_FLOWERS);
  session.open(ActivityId.BOUQUET);
  pick(/Fazer um arranjo/);
  pick(/Girassol/);
  session.close();
  assert.equal(store.state.festivals.draft.play.filled[0], 'sunflower');
  assert.ok(areFestivals(store.state.festivals));
  session.open(ActivityId.BOUQUET);
  pick(/Continuar/);
  pick(/Rosa/);
  pick(/Samambaia/);
  pick(/Pronto/);
  assert.equal(store.state.festivals.draft, null);
  assert.equal(involvementIn(store.state, ActivityId.BOUQUET), Involvement.JOINED);
  assert.deepEqual(seen.moments, [FESTIVAL_MOMENTS[ActivityId.BOUQUET]]);
  assert.equal(view().board.spots.length, 0);
  const { inventory } = store.state;
  pick(/Montar outro/);
  pick(/Lavanda/);
  pick(/Lavanda/);
  pick(/Lavanda/);
  pick(/Pronto/);
  assert.equal(store.state.inventory, inventory);
  assert.equal(seen.moments.length, 1);
});

test('clicar em um lugar ou girar move o cursor, e nada disso conta como jogada perdida', () => {
  const { store, session, pick } = joinFestival(LIGHTS);
  session.open(ActivityId.LANTERNS);
  session.turn(1);
  session.pickSpot(2);
  pick(/Pendurar/);
  session.pickSpot(3);
  assert.equal(store.state.festivals.draft.play.cursor, 3);
  session.turn(1);
  assert.equal(store.state.festivals.draft.play.cursor, 4);
});

test('só olhar também conta, e não impede de participar depois', () => {
  const { store, session, pick } = joinFestival(HARVEST);
  session.open(ActivityId.BASKETS);
  pick(/Só olhar/);
  assert.equal(involvementIn(store.state, ActivityId.BASKETS), Involvement.WATCHED);
  pick(/Experimentar/);
  assert.ok(GAMES[ActivityId.BASKETS].isPlay(GAMES[ActivityId.BASKETS].start(0)));
});

test('trocar sementes pergunta antes, e quem não tem ajuda e leva duas', () => {
  const { TURNIP_SEEDS, TOMATO_SEEDS } = ItemId;
  const trade = joinFestival(FIRST_FLOWERS, { items: { [TURNIP_SEEDS]: 5 } });
  trade.session.open(ActivityId.SEED_SWAP);
  trade.pick(/Trocar sementes de nabo/);
  trade.pick(/tomate/);
  assert.match(trade.view().text, /Saem da sua mochila 3 × Sementes de nabo/);
  assert.equal(countItem(trade.store.state.inventory, TURNIP_SEEDS), 5);
  trade.pick(/^Trocar$/);
  assert.equal(countItem(trade.store.state.inventory, TURNIP_SEEDS), 2);
  assert.equal(countItem(trade.store.state.inventory, TOMATO_SEEDS), 3);
  trade.session.open(ActivityId.SEED_SWAP);
  assert.equal(trade.has(/Trocar/), false);

  const help = joinFestival(FIRST_FLOWERS);
  help.session.open(ActivityId.SEED_SWAP);
  help.pick(/Ajudar/);
  help.pick(/tomate/);
  help.pick(/Levar/);
  assert.equal(countItem(help.store.state.inventory, TOMATO_SEEDS), 2);
});

test('a mesa comprida alimenta igual quem trouxe e quem ajudou, e só pede com confirmação', () => {
  const start = joinFestival(HARVEST, { items: { [ItemId.TURNIP]: 1 } });
  start.session.open(ActivityId.SHARED_TABLE);
  start.pick(/Repartir: Nabo/);
  assert.equal(countItem(start.store.state.inventory, ItemId.TURNIP), 1);
  start.pick(/Pensar melhor/);
  start.pick(/Repartir: Nabo/);
  start.pick(/^Repartir$/);
  assert.equal(countItem(start.store.state.inventory, ItemId.TURNIP), 0);
  assert.deepEqual(start.seen.moments, [FESTIVAL_MOMENTS[ActivityId.SHARED_TABLE]]);

  const helper = joinFestival(HARVEST);
  helper.store.update({ needs: { satiety: 40, hydration: 40 } });
  helper.session.open(ActivityId.SHARED_TABLE);
  helper.pick(/Ajudar/);
  assert.ok(helper.store.state.needs.satiety > 40);
});

test('as provinhas da festa não custam nada e valem uma vez por ano', () => {
  [[SUN_ARRIVAL, ActivityId.REFRESHMENTS, /melancia/], [LIGHTS, ActivityId.CAULDRON, /pinhão/]].forEach(
    ([festivalId, activityId, pattern]) => {
      const { store, session, pick, view } = joinFestival(festivalId);
      store.update({ needs: { satiety: 30, hydration: 30 } });
      const { economy, inventory } = store.state;
      session.open(activityId);
      pick(pattern);
      assert.ok(store.state.needs.hydration > 30);
      assert.equal(store.state.economy, economy);
      assert.equal(store.state.inventory, inventory);
      session.open(activityId);
      assert.equal(view().options.length, 1);
    },
  );
});

test('o pôr do sol e as luzes guardam um momento no diário', () => {
  [[SUN_ARRIVAL, ActivityId.SUNSET], [LIGHTS, ActivityId.QUIET_LIGHTS]].forEach(([festivalId, activityId]) => {
    const { store, session, pick } = joinFestival(festivalId, { hour: 18 });
    session.open(activityId);
    pick(/Sentar|Ficar/);
    assert.deepEqual(store.state.story.moments, [FESTIVAL_MOMENTS[activityId]]);
  });
});

test('a lembrança vem uma vez por ano, e no ano seguinte a festa recomeça', () => {
  const first = joinFestival(LIGHTS);
  first.session.open(KEEPSAKE_STATION);
  first.pick(/Guardar/);
  assert.equal(countItem(first.store.state.inventory, ItemId.PINE_NUT), 3);
  first.session.open(KEEPSAKE_STATION);
  assert.equal(first.has(/Guardar/), false);
  const { clock } = festivalDay(LIGHTS, { year: 2, hour: PARTY_HOUR });
  first.store.update({ clock });
  first.session.open(KEEPSAKE_STATION);
  assert.equal(first.has(/Guardar/), true);
});
