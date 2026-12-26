import assert from 'node:assert/strict';
import { test } from 'node:test';
import { build, checkPlacement, dismantle } from '../src/domain/construction.js';
import { FailureReason } from '../src/domain/failureReason.js';
import { createGameState } from '../src/domain/gameState.js';
import { addItem, countItem, removeItem } from '../src/domain/inventory.js';
import { gather, isGatheredProp } from '../src/domain/exploration.js';
import { ItemId } from '../src/domain/items.js';
import { isMature, plotKey } from '../src/domain/plots.js';
import { Prop } from '../src/domain/props.js';
import { StructureKind } from '../src/domain/structures.js';
import { GAME_HOUR } from '../src/domain/time/timeConfig.js';
import { passTime } from '../src/domain/time/passTime.js';
import { createArableCheck } from '../src/domain/property.js';
import { RegionId } from '../src/domain/regions.js';
import { reachableTiles } from './support/reachableTiles.js';
import { farm, landOf, passDays, strike, useItem } from './support/wildScenario.js';
import { withPracticalLessons } from './support/learned.js';

const NEW_FIELD = { column: 32, row: 28 };
const FAR_AWAY = [{ column: 40, row: 17 }];
const gardenFences = farm.props.filter(({ type }) => type === Prop.FENCE);
const place = (kind, tile) => ({ map: farm, kind, ...tile, playerTiles: FAR_AWAY });

const takeDown = ({ state, planks }, fence) => {
  const result = strike(state, ItemId.AXE, fence);
  assert.equal(result.ok, true, result.reason);
  const { inventory } = removeItem(result.state.inventory, ItemId.PLANK, 1);
  return { state: { ...result.state, inventory }, planks: planks + 1 };
};
const startWithHammer = () => {
  const state = withPracticalLessons(createGameState());
  return { ...state, inventory: addItem(state.inventory, ItemId.HAMMER, 1).inventory };
};
const takeDownGarden = () => gardenFences.reduce(takeDown, { state: startWithHammer(), planks: 0 });

test('uma horta nova, longe da antiga: arar, plantar, regar, crescer e colher', () => {
  let { state } = useItem(withPracticalLessons(createGameState()), ItemId.HOE, NEW_FIELD);
  state = useItem(state, ItemId.TURNIP_SEEDS, NEW_FIELD).state;
  while (!isMature(state.plots.get(plotKey(NEW_FIELD)))) {
    const watered = useItem(state, ItemId.WATERING_CAN, NEW_FIELD);
    state = passTime(watered.ok ? watered.state : state, GAME_HOUR);
  }
  const harvested = useItem(state, null, NEW_FIELD);
  assert.equal(harvested.ok, true);
  assert.equal(countItem(harvested.state.inventory, ItemId.TURNIP), 1);
});

test('a horta inicial inteira muda de lugar com as mesmas tábuas', () => {
  const garden = takeDownGarden();
  assert.equal(garden.planks, gardenFences.length);
  const planks = 6;
  const { inventory } = addItem(garden.state.inventory, ItemId.PLANK, planks);
  const freed = { ...garden.state, inventory };
  assert.equal(landOf(freed).props.some(({ type }) => type === Prop.FENCE), false);

  const spots = Array.from({ length: 6 }, (_, index) => ({ column: 28 + index, row: 31 })).filter(
    (tile) => checkPlacement(freed, place(StructureKind.FENCE, tile)).ok,
  );
  assert.ok(spots.length >= 4);
  const rebuilt = spots.reduce((state, tile) => build(state, place(StructureKind.FENCE, tile)).state, freed);
  assert.equal(countItem(rebuilt.inventory, ItemId.PLANK), planks - spots.length);

  const again = rebuilt.homestead.buildings.reduce(
    (state, { buildingId }) => dismantle(state, buildingId).state,
    rebuilt,
  );
  assert.equal(countItem(again.inventory, ItemId.PLANK), planks);
  assert.equal(passDays(again, 60).homestead.buildings.length, 0);
});

test('uma cerca desmontada pode voltar para o mesmo lugar, e o portão devolve tudo', () => {
  const [fence] = gardenFences;
  const { state } = strike(startWithHammer(), ItemId.AXE, fence);
  assert.equal(build(state, place(StructureKind.FENCE, fence)).ok, true);
  const supplied = { ...state, inventory: addItem(state.inventory, ItemId.PLANK, 1).inventory };
  const gate = build(supplied, place(StructureKind.GATE, fence));
  assert.equal(countItem(gate.state.inventory, ItemId.PLANK), 0);
  const back = dismantle(gate.state, gate.building.buildingId);
  assert.equal(countItem(back.state.inventory, ItemId.PLANK), 2);
});

test('sem as cercas, a horta antiga continua cultivável e tudo continua alcançável', () => {
  const { state: freed } = takeDownGarden();
  assert.equal(useItem(freed, ItemId.HOE, { column: 25, row: 9 }).ok, true);
  assert.equal(useItem(freed, ItemId.HOE, gardenFences[0]).ok, true);
  const before = reachableTiles(farm);
  const after = reachableTiles(landOf(freed));
  assert.ok([...before].every((key) => after.has(key)));
});

test('caminho, água, casa, bosque e fora da propriedade recusam a enxada', () => {
  [
    { column: 12, row: 14 },
    { column: 12, row: 23 },
    { column: 10, row: 8 },
    { column: 1, row: 10 },
    { column: 46, row: 18 },
    { column: 34, row: 9 },
  ].forEach((tile) =>
    assert.equal(useItem(createGameState(), ItemId.HOE, tile).reason, FailureReason.NOT_FARMLAND, plotKey(tile)),
  );
});

test('colhido o graveto, o chão dele também pode virar canteiro, sem duplicar o graveto', () => {
  const twig = farm.props.find(({ type }) => type === Prop.TWIG);
  const spotId = `farm:${plotKey(twig)}`;
  const till = (state) => {
    const isTaken = (prop) => isGatheredProp(state, RegionId.FARM, prop);
    return createArableCheck(RegionId.FARM, landOf(state), isTaken)(twig);
  };
  const fresh = createGameState();
  assert.equal(till(fresh), false);
  const { state } = gather(fresh, { spotId });
  assert.equal(till(state), true);
  const plots = new Map([[plotKey(twig), { moistureMs: 0, crop: null }]]);
  const later = passTime({ ...state, plots }, 5 * GAME_HOUR);
  assert.equal(landOf(later).props.some(({ type, column, row }) => type === Prop.TWIG && column === twig.column && row === twig.row), false);
});
