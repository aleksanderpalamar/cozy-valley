import assert from 'node:assert/strict';
import { test } from 'node:test';
import { hasVisited } from '../src/domain/festival/editions.js';
import { openFestival } from '../src/domain/festival/festivalClock.js';
import { FESTIVALS } from '../src/domain/festival/festivals.js';
import { listFestiveGround } from '../src/domain/festival/festiveGround.js';
import { createOpeningTimeline, describeOpening } from '../src/domain/festival/opening.js';
import { ENTRANCES, findGuestSpots, gatherGuests } from '../src/domain/festival/openingGuests.js';
import { OPENING_LINES } from '../src/domain/festival/openingLines.js';
import { findPath } from '../src/domain/pathfinding.js';
import { measureTimeline } from '../src/domain/prologue/pacing.js';
import { regionMapOf } from '../src/domain/regionMaps.js';
import { tileKey } from '../src/domain/tiles.js';
import { findHabits } from '../src/domain/habits.js';
import { createOpeningSession } from '../src/festival/opening/openingSession.js';
import { createGameStore } from '../src/gameStore.js';
import { createVillagerCrowd } from '../src/village/villagerCrowd.js';
import { festivalDay, withForecast } from './support/festivalScenario.js';

const FRAME_MS = 50;
const FESTIVAL_IDS = Object.keys(FESTIVALS);
const hourOf = (minutes) => minutes / 60;

const listScenes = () =>
  FESTIVAL_IDS.flatMap((festivalId) => {
    const { opensAt, closesAt } = FESTIVALS[festivalId];
    return ['sunny', 'rain'].flatMap((weather) =>
      [opensAt, opensAt + 150, closesAt - 10].map((minutes) => ({
        festivalId,
        state: withForecast(festivalDay(festivalId, { hour: hourOf(minutes) }), weather),
      })),
    );
  });

test('toda festa tem abertura curta, ao ar livre ou na cantina, uma vez por edição', () => {
  listScenes().forEach(({ festivalId, state }) => {
    const opening = describeOpening(state);
    assert.equal(opening.title, FESTIVALS[festivalId].name);
    const length = measureTimeline(createOpeningTimeline(opening));
    assert.ok(length >= 14_000 && length <= 21_000, `${festivalId} ${length}`);
    const seen = { ...state, festivals: { editions: { [`${festivalId}-1`]: {} }, draft: null } };
    assert.equal(describeOpening(seen), null);
  });
  FESTIVAL_IDS.forEach((festivalId) =>
    assert.equal(describeOpening(festivalDay(festivalId, { hour: 9 })), null),
  );
});

test('quem recebe está sempre na festa, e a câmera termina ali', () => {
  listScenes().forEach(({ festivalId, state }) => {
    const spot = findGuestSpots(state)[OPENING_LINES[festivalId].hostId];
    const { to, from } = describeOpening(state).camera;
    assert.deepEqual(to, { column: spot.column, row: spot.row });
    assert.notDeepEqual(from, to);
  });
});

test('todo lugar de convidado é só dele e dá para chegar andando de qualquer entrada', () => {
  listScenes().forEach(({ festivalId, state }) => {
    const spots = Object.values(findGuestSpots(state));
    assert.ok(spots.length >= 6, festivalId);
    assert.equal(new Set(spots.map(tileKey)).size, spots.length, festivalId);
    spots.forEach((spot) =>
      ENTRANCES[spot.regionId].forEach((entrance) => {
        const path = findPath(regionMapOf(spot.regionId), entrance, spot, listFestiveGround(spot.regionId));
        assert.ok(path, `${festivalId} ${JSON.stringify(entrance)}`);
      }),
    );
  });
});

const createCrowd = (state, regionId) =>
  createVillagerCrowd({ regionId, clock: state.clock, habits: () => findHabits(state) });

test('os convidados chegam andando, ficam durante a cena e depois seguem o próprio dia', () => {
  listScenes().forEach(({ festivalId, state }) => {
    const spots = findGuestSpots(state);
    const { regionId, lines } = describeOpening(state);
    const crowd = createCrowd(state, regionId);
    const guests = gatherGuests({ ...state, routines: crowd.routines });
    crowd.gather(guests);
    const advance = (ms) => {
      for (let passed = 0; passed < ms; passed += FRAME_MS) crowd.advance(state.clock, FRAME_MS, null);
    };
    advance(measureTimeline(createOpeningTimeline({ lines })) - 2_000);
    Object.keys(guests).forEach((npcId) => {
      const { x, y, activity } = crowd.find(npcId);
      const { column, row } = spots[npcId];
      assert.deepEqual([x / 16, y / 16, activity], [column + 0.5, row + 0.5, 'idle'], `${festivalId} ${npcId}`);
    });
    advance(60_000);
    Object.values(crowd.routines).forEach(({ route }) => assert.ok(route.length > 0));
  });
});

test('nos efeitos reduzidos os convidados já estão em seus lugares', () => {
  const state = festivalDay('harvest', { hour: 10 });
  const spots = findGuestSpots(state);
  const guests = gatherGuests(state, { isCalm: true });
  assert.ok(Object.keys(guests).length > 0);
  Object.entries(guests).forEach(([npcId, { x, y }]) =>
    assert.deepEqual([x / 16 - 0.5, y / 16 - 0.5], [spots[npcId].column, spots[npcId].row]),
  );
});

const stageFrom = (state, regionId = 'village') => {
  const store = createGameStore(state);
  const log = [];
  const note = (name) => () => log.push(name);
  const session = createOpeningSession({
    store,
    regionId,
    isBusy: () => false,
    isCalm: () => false,
    view: { open: note('open'), close: note('close'), hush: note('hush'), show: ({ line }) => log.push(line?.text ?? 'title') },
    stage: { cover: note('cover'), raise: note('raise'), leave: note('leave'), restore: note('restore') },
    village: { stage: note('stage'), dismiss: note('dismiss') },
  });
  return { store, log, session };
};

test('a abertura cobre, mostra, fala e devolve o jogo sozinha, uma vez só', () => {
  const state = festivalDay('first-flowers', { hour: 10 });
  const { store, log, session } = stageFrom(state);
  session.update(FRAME_MS);
  assert.deepEqual([session.isOpen(), hasVisited(store.state, openFestival(state))], [true, false]);
  for (let passed = 0; passed < 25_000; passed += FRAME_MS) session.update(FRAME_MS);
  const texts = OPENING_LINES['first-flowers'].outdoors.map(({ text }) => text);
  assert.deepEqual(log, [
    'open', 'cover', 'stage', 'raise', 'title', ...texts, 'hush', 'leave', 'dismiss', 'close', 'restore',
  ]);
  assert.deepEqual([session.isOpen(), hasVisited(store.state, openFestival(state))], [false, true]);
});

test('dá para avançar e pular, e sair no meio não conta como vista', () => {
  const state = festivalDay('lights', { hour: 16 });
  const { store, log, session } = stageFrom(state);
  session.update(FRAME_MS);
  session.confirm();
  session.close();
  session.update(300);
  session.confirm();
  assert.equal(log.at(-1), OPENING_LINES.lights.outdoors[0].text);
  session.close();
  session.close();
  assert.equal(log.filter((entry) => entry === 'leave').length, 1);
  session.abandon();
  assert.equal(session.isOpen(), false);
  assert.equal(hasVisited(store.state, openFestival(state)), false);
  const away = stageFrom(state, 'farm');
  away.session.update(FRAME_MS);
  assert.equal(away.session.isOpen(), false);
});
