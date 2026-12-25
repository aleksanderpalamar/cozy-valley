import assert from 'node:assert/strict';
import { test } from 'node:test';
import { FixtureId, findFixtures } from '../src/domain/fixtures.js';
import { createGameState } from '../src/domain/gameState.js';
import { InteractionKind, resolveInteraction } from '../src/domain/interaction.js';
import { regionMapOf } from '../src/domain/regionMaps.js';
import { RegionId } from '../src/domain/regions.js';
import { TapKind, resolveTap } from '../src/domain/tapTarget.js';
import { atTime } from '../src/domain/time/timeConfig.js';
import { createGameStore } from '../src/gameStore.js';
import { createRestSession } from '../src/rest/restSession.js';

const bedsIn = (regionId) =>
  findFixtures(regionMapOf(regionId), regionId).filter(({ fixtureId }) => fixtureId === FixtureId.BED);

const setUp = (clock) => {
  const store = createGameStore({ ...createGameState(), clock });
  const seen = { panels: [], sleeps: 0 };
  const session = createRestSession({
    store,
    render: (panel) => seen.panels.push(panel),
    onSleep: () => (seen.sleeps += 1),
  });
  return { store, session, seen, panel: () => seen.panels.at(-1) };
};

test('só a cama da própria casa serve para dormir', () => {
  assert.equal(bedsIn(RegionId.HOME).length, 1);
  assert.equal(bedsIn(RegionId.POST_OFFICE).length, 0);
});

test('dá para deitar de qualquer lado livre da cama, mas não do outro lado do quarto', () => {
  const [bed] = bedsIn(RegionId.HOME);
  const from = (column, row) =>
    resolveInteraction({ x: column * 16 + 8, y: row * 16 + 8 }, { fixtures: [bed] });
  [0, 1, 2].forEach((up) => assert.equal(from(bed.column - 1, bed.row - up)?.label, 'Dormir'));
  assert.equal(from(bed.column - 3, bed.row), null);
});

test('no toque, qualquer parte da cama responde a quem está ao lado', () => {
  const [bed] = bedsIn(RegionId.HOME);
  const { solid } = regionMapOf(RegionId.HOME);
  const tile = { column: bed.column - 1, row: bed.row };
  assert.equal(solid[tile.row][tile.column], false);
  const position = { x: tile.column * 16 + 8, y: tile.row * 16 + 8 };
  const corners = [
    [2, 2],
    [30, 2],
    [2, 40],
    [30, 40],
  ].map(([x, y]) => ({ x: bed.column * 16 + x, y: (bed.row - 2) * 16 + y }));
  corners.forEach((point) => {
    const tap = resolveTap({ point, position, tile, places: { fixtures: [bed] }, props: [] });
    assert.equal(tap.kind, TapKind.INTERACT, JSON.stringify(point));
    assert.equal(tap.interaction.kind, InteractionKind.FIXTURE);
  });
});

test('deitar pede confirmação e conta quando a raposinha vai acordar', () => {
  const { session, seen, panel } = setUp({ day: 4, minutes: atTime(21, 40) });
  session.open();
  assert.match(panel().text, /21:40/);
  assert.match(panel().text, /06:00 do dia 5/);
  assert.equal(seen.sleeps, 0);
  session.confirm();
  assert.equal(seen.sleeps, 1);
  assert.equal(session.isOpen(), false);
});

test('de madrugada ela acorda no mesmo dia, e desistir não avança nada', () => {
  const { store, session, seen, panel } = setUp({ day: 4, minutes: atTime(2) });
  const before = store.state;
  session.open();
  assert.match(panel().text, /06:00 do dia 4/);
  session.choose(1);
  assert.equal(seen.sleeps, 0);
  assert.equal(session.isOpen(), false);
  assert.equal(store.state, before);
});
