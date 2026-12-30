import assert from 'node:assert/strict';
import { test } from 'node:test';
import { findWaterside } from '../src/domain/castSpot.js';
import { Direction } from '../src/domain/direction.js';
import { FailureReason } from '../src/domain/failureReason.js';
import { Habitat, findHabitat } from '../src/domain/fish.js';
import { createGameState } from '../src/domain/gameState.js';
import { InteractionKind, resolveInteraction } from '../src/domain/interaction.js';
import { RegionId } from '../src/domain/regions.js';
import { regionMapOf } from '../src/domain/regionMaps.js';
import { isStandable } from '../src/domain/location.js';
import { SeaAct, fallbackCrossing, listCrossings } from '../src/domain/sea/crossings.js';
import { MOORING, PIER, PIER_REGION, feetSpotOf } from '../src/domain/sea/seaPlaces.js';
import { Gait, gaitOf } from '../src/domain/sea/gait.js';
import { returnSafely } from '../src/domain/sea/safeReturn.js';
import { describeSeaMenu } from '../src/sea/seaMenu.js';
import { describeTouchActions } from '../src/input/touchActions.js';
import { act, feetTile } from './support/seaPlay.js';
import { freeDiver, fullDiver, placedAt } from './support/seaScenario.js';

const { OPEN_SEA, SEA_SHALLOWS, BEACH } = RegionId;
const { FISH, SWIM, EMBARK, LAND, DIVE } = SeaAct;
const onPier = (state, facing = Direction.RIGHT) => {
  const placed = placedAt(state, PIER_REGION, PIER.column, PIER.row);
  return { ...placed, location: { ...placed.location, facing } };
};
const crossingAt = (state) => {
  const { regionId } = state.location;
  const near = resolveInteraction(feetSpotOf(state.location), { crossings: listCrossings(state, regionId) });
  return near ?? fallbackCrossing(state, regionId, state.location);
};
const labelsOf = (crossing) => describeSeaMenu(crossing).options.map(({ label }) => label);

test('em qualquer ponto do píer a escolha é pescar, nadar ou entrar no barco', () => {
  [52, 55, 59].forEach((column) => {
    const state = placedAt(createGameState(), PIER_REGION, column, 29.8);
    assert.deepEqual(crossingAt(state).choices, [FISH, SWIM, EMBARK], String(column));
  });
  assert.deepEqual(labelsOf(crossingAt(onPier(createGameState()))), ['Pescar', 'Nadar', 'Entrar no barco', 'Fechar']);
  assert.equal(resolveInteraction({ x: 45 * 16, y: 31 * 16 }, { crossings: listCrossings(createGameState(), BEACH) }), null);
});

test('conversar com quem está no píer passa na frente do menu', () => {
  const state = onPier(createGameState());
  const { x, y } = feetSpotOf(state.location);
  const found = resolveInteraction({ x, y }, { villagers: [{ npcId: 'cora', x: x + 12, y }], crossings: listCrossings(state, BEACH) });
  assert.equal(found.kind, InteractionKind.TALK);
});

test('nadar não pede leitura: a pessoa cai na água, do lado para onde olha, sem o barco', () => {
  [Direction.RIGHT, Direction.UP, Direction.DOWN].forEach((facing) => {
    const { state } = act({ ...onPier(createGameState(), facing), location: { ...onPier(createGameState(), facing).location, column: 59 } }, SWIM);
    assert.equal(state.location.regionId, OPEN_SEA, facing);
    assert.equal(gaitOf(state, OPEN_SEA), Gait.FLOAT, facing);
    assert.equal(state.sea.boat, null);
    const { column, row } = feetTile(state.location);
    assert.equal(regionMapOf(OPEN_SEA).terrain[row][column], 'sea', facing);
    assert.ok(isStandable(regionMapOf(OPEN_SEA), state.location), facing);
  });
});

test('dentro da água, perto do píer, dá para mergulhar ou subir', () => {
  const { state } = act(onPier(freeDiver()), SWIM);
  assert.deepEqual(crossingAt(state).choices, [DIVE, LAND]);
  assert.equal(act(state, DIVE).state.location.regionId, SEA_SHALLOWS);
  const novice = act(onPier(createGameState()), SWIM).state;
  assert.equal(act(novice, DIVE).reason, FailureReason.NEEDS_LESSON);
  const farther = { ...state, location: { ...state.location, column: 40, row: 50 } };
  assert.equal(crossingAt(farther).act, DIVE);
});

test('de qualquer ponto do píer, quem nada consegue mergulhar logo em seguida', () => {
  [52, 53, 55, 57, 59].forEach((column) =>
    [Direction.UP, Direction.DOWN].forEach((facing) => {
      const start = onPier(freeDiver(), facing);
      const { state } = act({ ...start, location: { ...start.location, column } }, SWIM);
      const below = act(state, DIVE);
      assert.equal(below.ok && below.state.location.regionId, SEA_SHALLOWS, `${column} ${facing}`);
      assert.ok(isStandable(regionMapOf(SEA_SHALLOWS), below.state.location), `${column} ${facing}`);
    }),
  );
});

test('no barco a escolha é pescar ou mergulhar, e perto do píer também desentrar no barco', () => {
  const moored = act(onPier(fullDiver()), EMBARK).state;
  assert.deepEqual(crossingAt(moored).choices, [FISH, DIVE, LAND]);
  const away = { ...moored, location: { ...moored.location, column: 60, row: 50 } };
  assert.deepEqual(crossingAt(away).choices, [FISH, DIVE]);
  assert.deepEqual(labelsOf(crossingAt(away)), ['Pescar', 'Mergulhar', 'Fechar']);
});

test('nadando ao lado do barco dá para subir nele', () => {
  const { state } = act(onPier(fullDiver()), SWIM);
  const beside = { ...state, sea: { ...state.sea, boat: { ...MOORING, column: 60, row: 50 } }, location: { ...state.location, column: 61, row: 50 } };
  assert.deepEqual(crossingAt(beside).choices, [DIVE, EMBARK]);
});

test('no toque, um menu aparece como escolha', () => {
  const interaction = { kind: InteractionKind.SEA, ...listCrossings(createGameState(), BEACH)[0] };
  const { primary } = describeTouchActions({ fishingPhase: null, isEditing: false, interaction, itemId: null });
  assert.equal(primary.label, 'Escolher');
});

test('quem fecha o jogo nadando volta no píer', () => {
  const { state } = act(onPier(createGameState()), SWIM);
  assert.equal(returnSafely(state).location.regionId, PIER_REGION);
});

test('do barco se pesca peixe de mar', () => {
  const map = regionMapOf(OPEN_SEA);
  assert.equal(findHabitat(OPEN_SEA, map, { column: 60, row: 50 }), Habitat.SEA);
  assert.equal(findHabitat(OPEN_SEA, map, { column: 12, row: 46 }), null);
});

test('a água mais perto é achada, e a direção para onde se olha vem primeiro', () => {
  const isWater = ({ column, row }) => row < 5 || column > 12;
  const at = { column: 10, row: 5 };
  assert.deepEqual(findWaterside(at, Direction.LEFT, isWater), { direction: Direction.UP, tile: { column: 10, row: 4 } });
  assert.equal(findWaterside({ column: 12, row: 5 }, Direction.RIGHT, isWater).direction, Direction.RIGHT);
  assert.equal(findWaterside({ column: 3, row: 40 }, Direction.UP, isWater), null);
});
