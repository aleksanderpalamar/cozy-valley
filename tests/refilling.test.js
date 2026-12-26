import assert from 'node:assert/strict';
import { test } from 'node:test';
import { FailureReason } from '../src/domain/failureReason.js';
import { createGameState } from '../src/domain/gameState.js';
import { InteractionKind } from '../src/domain/interaction.js';
import { ItemId } from '../src/domain/items.js';
import { regionMapOf } from '../src/domain/regionMaps.js';
import { RegionId } from '../src/domain/regions.js';
import { WATERING_CAN_CAPACITY } from '../src/domain/wateringCan.js';
import { waterIn } from '../src/domain/waterContainers.js';
import { WaterSourceId, findWaterAt } from '../src/domain/waterSources.js';
import { createGameStore } from '../src/gameStore.js';
import { createRefillSession } from '../src/hydration/refillSession.js';
import { TapKind, resolveTap } from '../src/domain/tapTarget.js';
import { findPoints } from '../src/domain/points.js';
import { describeTouchActions } from '../src/input/touchActions.js';
import { describeInteraction } from '../src/world/describeInteraction.js';

const at = (column, row) => ({ column, row });
const BARREL = at(17, 9);
const LAKE = at(12, 23);
const GRASS = at(16, 12);

const setUp = ({ regionId = RegionId.FARM, water = 2, selectedSlot = 1 } = {}) => {
  const state = createGameState();
  const store = createGameStore({
    ...state,
    selectedSlot,
    inventory: state.inventory.with(1, { ...state.inventory[1], water }),
  });
  const seen = { fills: [], failures: [] };
  const session = createRefillSession({
    regionId,
    map: regionMapOf(regionId),
    store,
    presenter: {
      showRefill: (result) => seen.fills.push(result),
      showFailure: (reason) => seen.failures.push(reason),
    },
  });
  return { store, session, seen, water: () => waterIn(store.state.inventory[1]) };
};

test('poço, lago, rio, nascente e barris são fontes; terra e mar não', () => {
  const sourceAt = (regionId, tile) => findWaterAt(regionId, regionMapOf(regionId), tile)?.sourceId;
  assert.equal(sourceAt(RegionId.FARM, BARREL), 'barrel');
  assert.equal(sourceAt(RegionId.FARM, LAKE), WaterSourceId.LAKE);
  [at(21, 33), at(22, 33), at(21, 32), at(22, 32)].forEach((tile) =>
    assert.equal(sourceAt(RegionId.VILLAGE, tile), WaterSourceId.WELL),
  );
  assert.equal(sourceAt(RegionId.SHED, at(23, 14)), 'barrel');
  assert.equal(sourceAt(RegionId.FARM, GRASS), undefined);
  assert.equal(sourceAt(RegionId.BEACH, at(50, 8)), undefined);
});

test('de frente para a água, o regador enche de uma vez', () => {
  [
    [RegionId.FARM, BARREL],
    [RegionId.FARM, LAKE],
    [RegionId.VILLAGE, at(21, 33)],
  ].forEach(([regionId, tile]) => {
    const { session, seen, water } = setUp({ regionId, water: 0 });
    assert.equal(session.use(tile), true);
    assert.equal(water(), WATERING_CAN_CAPACITY);
    assert.equal(seen.fills.length, 1);
  });
});

test('cheio, em água salgada, em terra ou com outro item na mão nada muda', () => {
  const full = setUp({ water: WATERING_CAN_CAPACITY });
  assert.equal(full.session.use(LAKE), true);
  assert.deepEqual(full.seen.failures, [FailureReason.CAN_FULL]);

  const sea = setUp({ regionId: RegionId.BEACH });
  assert.equal(sea.session.use(at(50, 8)), true);
  assert.deepEqual(sea.seen.failures, [FailureReason.SALTY_FOR_PLANTS]);
  assert.equal(sea.water(), 2);

  const field = setUp();
  assert.equal(field.session.use(GRASS), false);
  const hoe = setUp({ selectedSlot: 0 });
  assert.equal(hoe.session.use(LAKE), false);
  assert.equal(hoe.water(), 2);
});

test('a fonte só se oferece para encher quando o regador na mão tem espaço', () => {
  assert.equal(setUp().session.findSource(BARREL).isRefill, true);
  assert.equal(setUp({ water: WATERING_CAN_CAPACITY }).session.findSource(BARREL), null);
  assert.equal(setUp({ selectedSlot: 0 }).session.findSource(BARREL), null);
  assert.equal(setUp().session.barrels.length, 2);
  assert.equal(setUp({ selectedSlot: 0 }).session.barrels.length, 0);
});

test('tocar no barril da varanda enche o regador, em vez de sentar', () => {
  const places = { points: findPoints(RegionId.FARM), waters: setUp().session.barrels };
  const position = { x: 17.5 * 16, y: 10.3 * 16 };
  [[17.5, 9.1], [17.2, 9.5], [17.8, 9.9]].forEach(([x, y]) => {
    const tap = resolveTap({
      point: { x: x * 16, y: y * 16 },
      position,
      tile: at(17, 10),
      places,
      props: [],
    });
    assert.equal(tap.kind, TapKind.INTERACT);
    assert.equal(tap.interaction.kind, InteractionKind.WATER);
  });
});

test('o aviso e o botão de toque dizem que dá para encher', () => {
  const interaction = { kind: InteractionKind.WATER, ...setUp().session.findSource(BARREL) };
  assert.equal(describeInteraction(interaction), 'Encher o regador: Barril de água');
  const { primary } = describeTouchActions({
    fishingPhase: null,
    isBuilding: false,
    interaction,
    itemId: ItemId.WATERING_CAN,
  });
  assert.equal(primary.label, 'Encher');
});
