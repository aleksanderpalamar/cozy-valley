import assert from 'node:assert/strict';
import { test } from 'node:test';
import {
  advanceGathered,
  gather,
  inspectPoint,
  isInspected,
  learnFacts,
  visitRegion,
} from '../src/domain/exploration.js';
import { FailureReason } from '../src/domain/failureReason.js';
import { GATHERABLES, findGatherSpots } from '../src/domain/gathering.js';
import { createGameState } from '../src/domain/gameState.js';
import { addItem, countItem } from '../src/domain/inventory.js';
import { ItemId } from '../src/domain/items.js';
import { FactId } from '../src/domain/lore/facts.js';
import { POINTS, PointId, findPoints, resolvePage } from '../src/domain/points.js';
import { QuestId, QuestStatus } from '../src/domain/quests.js';
import { RegionId, createRegionMap } from '../src/domain/regions.js';
import { TILE_SIZE } from '../src/domain/terrain.js';
import { reachableTiles, tileKey } from './support/reachableTiles.js';

const fill = (state) => ({
  ...state,
  inventory: state.inventory.map((slot) => slot ?? { itemId: ItemId.PUMPKIN, quantity: 99 }),
});
const spot = findGatherSpots(RegionId.BEACH, createRegionMap(RegionId.BEACH).map).find(
  ({ itemId }) => itemId === ItemId.SHELL,
);

test('cada ponto de interesse está sobre o objeto que descreve e ao alcance do jogador', () => {
  Object.entries(POINTS).forEach(([pointId, { regionId, prop, column, row }]) => {
    const { map } = createRegionMap(regionId);
    const placed = map.props.find((item) => item.column === column && item.row === row);
    assert.equal(placed?.type, prop, pointId);
    const { x, y } = findPoints(regionId).find((point) => point.pointId === pointId);
    const front = { column: Math.floor(x / TILE_SIZE), row: Math.floor(y / TILE_SIZE) };
    assert.ok(reachableTiles(map).has(tileKey(front)), pointId);
  });
});

test('as três regiões novas têm pontos de interesse e coisas para coletar ou descobrir', () => {
  [RegionId.RUINS, RegionId.CAVE, RegionId.BEACH].forEach((regionId) =>
    assert.ok(findPoints(regionId).length >= 3, regionId),
  );
  const spotsIn = (regionId) => findGatherSpots(regionId, createRegionMap(regionId).map);
  assert.ok(spotsIn(RegionId.BEACH).filter(({ itemId }) => itemId === ItemId.SHELL).length >= 5);
  assert.ok(spotsIn(RegionId.CAVE).length >= 8);
  [RegionId.CAVE, RegionId.BEACH].forEach((regionId) => {
    const reachable = reachableTiles(createRegionMap(regionId).map);
    spotsIn(regionId).forEach(({ x, y }) => {
      const tile = { column: Math.floor(x / TILE_SIZE), row: Math.floor(y / TILE_SIZE) };
      assert.ok(reachable.has(tileKey(tile)), tileKey(tile));
    });
  });
});

test('examinar revela o fato uma única vez', () => {
  const first = inspectPoint(createGameState(), PointId.RUINS_MURAL);
  assert.deepEqual(first.newFacts, [FactId.LUMEIROS]);
  assert.equal(isInspected(first.state, PointId.RUINS_MURAL), true);
  const again = inspectPoint(first.state, PointId.RUINS_MURAL);
  assert.deepEqual(again.newFacts, []);
  assert.equal(again.state, first.state);
});

test('o baú entrega o badalo só uma vez', () => {
  const first = inspectPoint(createGameState(), PointId.CAVE_CHEST);
  const again = inspectPoint(first.state, PointId.CAVE_CHEST);
  assert.equal(countItem(again.state.inventory, ItemId.BELL_TONGUE), 1);
  assert.notEqual(first.text, again.text);
});

test('com a mochila cheia, o badalo continua no baú', () => {
  const full = fill(createGameState());
  assert.deepEqual(inspectPoint(full, PointId.CAVE_CHEST), {
    ok: false,
    reason: FailureReason.INVENTORY_FULL,
  });
});

test('o texto de um lugar muda com o que o jogador descobriu', () => {
  const before = createGameState();
  const after = { ...before, quests: { [QuestId.BELL]: QuestStatus.COMPLETED } };
  const { pages } = POINTS[PointId.BEACH_SPYGLASS];
  assert.notEqual(resolvePage(before, pages).text, resolvePage(after, pages).text);
});

test('coletar guarda o item e o lugar só volta a render depois de um tempo', () => {
  const taken = gather(createGameState(), spot);
  assert.equal(countItem(taken.state.inventory, ItemId.SHELL), 1);
  assert.equal(gather(taken.state, spot).reason, FailureReason.ALREADY_GATHERED);

  const waiting = advanceGathered(taken.state.exploration, spot.respawnMs - 600);
  assert.deepEqual(waiting.gathered, { [spot.spotId]: 600 });
  const restored = advanceGathered(waiting, 600);
  assert.deepEqual(restored.gathered, {});
  assert.equal(gather({ ...taken.state, exploration: restored }, spot).ok, true);
});

test('com a mochila cheia, a concha continua na areia', () => {
  const full = fill(createGameState());
  assert.equal(gather(full, spot).reason, FailureReason.INVENTORY_FULL);
});

test('sem nada coletado, o tempo não cria um estado novo', () => {
  const { exploration } = createGameState();
  assert.equal(advanceGathered(exploration, 16), exploration);
});

test('visitas e fatos são registrados sem repetição', () => {
  const visited = visitRegion(createGameState(), RegionId.RUINS);
  assert.equal(visitRegion(visited, RegionId.RUINS), visited);
  const learned = learnFacts(visited, [FactId.LUMEIROS, FactId.LUMEIROS]);
  assert.deepEqual(learned.exploration.facts, [FactId.LUMEIROS]);
  assert.equal(learnFacts(learned, [FactId.LUMEIROS]), learned);
});

test('as coletas cabem no inventário junto com as ferramentas, sementes e colheitas', () => {
  const kinds = new Set(Object.values(GATHERABLES).map(({ itemId }) => itemId));
  const { inventory } = createGameState();
  const crops = [ItemId.TURNIP, ItemId.PUMPKIN, ItemId.RADISH, ItemId.RADISH_SEEDS];
  const result = [...crops, ...kinds].reduce(
    (current, itemId) => addItem(current.inventory, itemId, 1),
    { inventory },
  );
  assert.equal(result.ok, true);
});
