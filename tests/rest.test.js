import assert from 'node:assert/strict';
import { test } from 'node:test';
import { FixtureId, findFixtures } from '../src/domain/fixtures.js';
import { createGameState } from '../src/domain/gameState.js';
import { InteractionKind, resolveInteraction } from '../src/domain/interaction.js';
import { RegionId } from '../src/domain/regions.js';
import { TapKind, resolveTap } from '../src/domain/tapTarget.js';
import { atTime } from '../src/domain/time/timeConfig.js';
import { createGameStore } from '../src/gameStore.js';
import { createRestSession, greetWaking } from '../src/rest/restSession.js';
import { mapAsItStarts } from './support/homeScenario.js';

const bedsIn = (regionId) =>
  findFixtures(mapAsItStarts(regionId), regionId).filter(({ fixtureId }) => fixtureId === FixtureId.BED);

const setUp = (clock, stamina = 20) => {
  const store = createGameStore({ ...createGameState(), clock, stamina });
  const seen = { panels: [], rests: [] };
  const session = createRestSession({
    store,
    render: (panel) => seen.panels.push(panel),
    onRest: (rest) => seen.rests.push(rest),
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
  const { solid } = mapAsItStarts(RegionId.HOME);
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

test('antes de confirmar, a cama mostra a hora, o despertar e a energia de cada descanso', () => {
  const { session, seen, panel } = setUp({ day: 4, minutes: atTime(21, 40) });
  session.open();
  assert.match(panel().text, /21:40 do dia 4/);
  assert.match(panel().text, /energia está em 20/);
  const rests = panel().options.slice(0, -1);
  assert.deepEqual(
    rests.map(({ label }) => label),
    [
      'Cochilar 5 minutos',
      'Cochilar 10 minutos',
      'Cochilar 30 minutos',
      'Descansar 1 hora',
      'Dormir até as 06:00',
    ],
  );
  assert.equal(rests[2].detail, 'acorda às 22:10, dia 4 · +8 de energia');
  assert.equal(rests[4].detail, 'acorda às 06:00, dia 5 · +80 de energia');
  assert.equal(seen.rests.length, 0);
});

test('cada confirmação pede um descanso só, mesmo com toques repetidos', () => {
  const { store, session, seen } = setUp({ day: 4, minutes: atTime(21, 40) });
  const before = store.state;
  session.open();
  session.choose(3);
  session.choose(3);
  session.confirm();
  assert.deepEqual(seen.rests, [{ minutes: 60, wakesAt: { day: 4, minutes: atTime(22, 40) } }]);
  assert.equal(session.isOpen(), false);
  assert.equal(store.state, before);
});

test('desistir de deitar não avança nada', () => {
  const { store, session, seen } = setUp({ day: 4, minutes: atTime(2) });
  const before = store.state;
  session.open();
  session.choose(5);
  assert.equal(seen.rests.length, 0);
  assert.equal(session.isOpen(), false);
  assert.equal(store.state, before);
});

test('ao acordar, ela comenta a hora ou o dia novo', () => {
  const wakesAt = { day: 5, minutes: atTime(6) };
  assert.match(greetWaking({ minutes: null, wakesAt }, { name: 'Flora' }), /Flora.*dia 5/);
  assert.match(greetWaking({ minutes: 30, wakesAt }, { name: 'Flora' }), /06:00/);
});
