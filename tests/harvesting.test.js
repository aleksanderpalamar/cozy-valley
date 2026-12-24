import assert from 'node:assert/strict';
import { test } from 'node:test';
import { FailureReason } from '../src/domain/failureReason.js';
import { createGameState } from '../src/domain/gameState.js';
import { HARVESTABLES, isHarvestNode, strikeNode } from '../src/domain/harvesting.js';
import { addItem, countItem } from '../src/domain/inventory.js';
import { ItemId } from '../src/domain/items.js';
import { advanceLand, resolveLand } from '../src/domain/land.js';
import { Prop } from '../src/domain/props.js';
import { REGIONS, RegionId, createRegionMap } from '../src/domain/regions.js';
import { reachableTiles, tileKey } from './support/reachableTiles.js';

const { FARM, ROAD, CAVE, VILLAGE, RUINS } = RegionId;
const mapOf = (regionId) => createRegionMap(regionId).map;
const findNode = (regionId, type) =>
  mapOf(regionId).props.find(
    (prop) => prop.type === type && isHarvestNode(`${regionId}:${tileKey(prop)}`),
  );

const strike = (state, regionId, target, itemId, strikes) =>
  strikeNode(state, { regionId, map: resolveLand(mapOf(regionId), regionId, state), target, itemId, strikes });

const fell = (state, regionId, type) => {
  const target = findNode(regionId, type);
  const { tool, strikes } = HARVESTABLES[type];
  return { target, result: strike(state, regionId, target, tool, strikes - 1) };
};

test('cada golpe conta, e o último derruba a árvore e entrega a madeira', () => {
  const state = createGameState();
  const target = findNode(FARM, Prop.TREE);
  const first = strike(state, FARM, target, ItemId.AXE, 0);
  assert.equal(first.remaining, HARVESTABLES[Prop.TREE].strikes - 1);
  assert.equal(first.state, state);

  const { result } = fell(state, FARM, Prop.TREE);
  assert.equal(result.remaining, 0);
  result.yields.forEach(({ itemId, quantity }) =>
    assert.equal(countItem(result.state.inventory, itemId), quantity),
  );
  assert.ok(countItem(result.state.inventory, ItemId.WOOD) > 0);
});

test('na fazenda a mudança é permanente e libera o chão', () => {
  const { target, result } = fell(createGameState(), FARM, Prop.ROCK);
  const later = { ...result.state, land: advanceLand(result.state.land, 1e9) };
  const land = resolveLand(mapOf(FARM), FARM, later);
  assert.equal(land.solid[target.row][target.column], false);
  assert.equal(land.props.some((prop) => tileKey(prop) === tileKey(target)), false);
  assert.equal(strike(later, FARM, target, ItemId.PICKAXE, 9), null);
});

test('nas áreas de coleta o recurso volta com o tempo, nunca sobre quem está parado ali', () => {
  for (const [regionId, type] of [[ROAD, Prop.TREE], [CAVE, Prop.ORE]]) {
    const { target, result } = fell(createGameState(), regionId, type);
    const spotId = `${regionId}:${tileKey(target)}`;
    const solidAfter = (land) =>
      resolveLand(mapOf(regionId), regionId, { ...result.state, land }).solid[target.row][target.column];
    assert.equal(solidAfter(result.state.land), false);
    assert.equal(solidAfter(advanceLand(result.state.land, 1e9, [spotId])), false);
    assert.equal(solidAfter(advanceLand(result.state.land, 1e9)), true);
  }
});

test('cada recurso exige a ferramenta certa', () => {
  const state = createGameState();
  assert.equal(strike(state, FARM, findNode(FARM, Prop.TREE), ItemId.PICKAXE, 0).reason, FailureReason.NEEDS_AXE);
  assert.equal(strike(state, FARM, findNode(FARM, Prop.ROCK), null, 0).reason, FailureReason.NEEDS_PICKAXE);
  assert.equal(strike(state, CAVE, findNode(CAVE, Prop.ORE), ItemId.HOE, 0).reason, FailureReason.NEEDS_PICKAXE);
});

test('fora da propriedade e das áreas de coleta nada é alterado', () => {
  const state = createGameState();
  for (const regionId of [VILLAGE, RUINS]) {
    const tree = mapOf(regionId).props.find(({ type }) => type === Prop.TREE);
    assert.equal(strike(state, regionId, tree, ItemId.AXE, 9).reason, FailureReason.PROTECTED);
  }
  const forest = mapOf(FARM).props.find(({ type }) => type === Prop.FOREST);
  assert.equal(strike(state, FARM, forest, ItemId.AXE, 9).reason, FailureReason.PROTECTED);
  const house = mapOf(FARM).props.find(({ type }) => type === Prop.HOUSE);
  assert.equal(strike(state, FARM, house, ItemId.AXE, 9), null);
});

for (const regionId of [FARM, ROAD, CAVE]) {
  test(`${REGIONS[regionId].name}: recolher tudo não abre a borda do mapa`, () => {
    const map = mapOf(regionId);
    const cleared = Object.fromEntries(
      map.props
        .map((prop) => `${regionId}:${tileKey(prop)}`)
        .filter(isHarvestNode)
        .map((spotId) => [spotId, null]),
    );
    const land = resolveLand(map, regionId, { ...createGameState(), land: { cleared } });
    const exits = new Set(map.exits.map(tileKey));
    const leaks = [...reachableTiles(land)].filter((key) => {
      const [column, row] = key.split(',').map(Number);
      const isInside =
        column > 0 && row > 0 && column < map.columns - 1 && row < map.rows - 1;
      return !isInside && !exits.has(key);
    });
    assert.deepEqual(leaks, []);
    assert.ok(Object.keys(cleared).length >= 10);
  });
}

test('com a mochila cheia o recurso fica de pé e nada se perde', () => {
  const state = createGameState();
  const inventory = state.inventory.map((slot) => slot ?? { itemId: ItemId.PUMPKIN, quantity: 99 });
  const target = findNode(FARM, Prop.TREE);
  const result = strike({ ...state, inventory }, FARM, target, ItemId.AXE, 9);
  assert.deepEqual(result, { ok: false, reason: FailureReason.INVENTORY_FULL });
});

test('gravetos, pedras soltas e fibra bastam para as primeiras ferramentas, sem comprar nada', async () => {
  const { RECIPES, RecipeId } = await import('../src/domain/recipes.js');
  const { findGatherSpots } = await import('../src/domain/gathering.js');
  const { canMake } = await import('../src/domain/crafting.js');
  const found = [FARM, ROAD].flatMap((regionId) => {
    const map = mapOf(regionId);
    const reachable = reachableTiles(map);
    return findGatherSpots(regionId, map).filter((spot) => reachable.has(tileKey(spot)));
  });
  const { inventory } = found.reduce(
    (bag, { itemId }) => addItem(bag.inventory, itemId, 1),
    { inventory: createGameState().inventory },
  );
  const makesByHand = (recipeId) => {
    const { ingredients } = RECIPES[recipeId];
    return ingredients.every(({ itemId, quantity }) => {
      if (countItem(inventory, itemId) >= quantity) return true;
      const maker = Object.keys(RECIPES).find((id) => RECIPES[id].product.itemId === itemId);
      return Boolean(maker) && canMake({ inventory }, maker);
    });
  };
  for (const id of [RecipeId.AXE, RecipeId.PICKAXE, RecipeId.FISHING_ROD]) assert.ok(makesByHand(id), id);
});
