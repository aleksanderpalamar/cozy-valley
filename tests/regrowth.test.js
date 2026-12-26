import assert from 'node:assert/strict';
import { test } from 'node:test';
import { build, dismantle, moveBuilding } from '../src/domain/construction.js';
import { CropId } from '../src/domain/crops.js';
import { createGameState } from '../src/domain/gameState.js';
import { GroundState, readGround } from '../src/domain/ground.js';
import { addItems } from '../src/domain/inventory.js';
import { ItemId } from '../src/domain/items.js';
import { Prop } from '../src/domain/props.js';
import { restUntil } from '../src/domain/rest.js';
import { StructureKind } from '../src/domain/structures.js';
import { tileKey } from '../src/domain/tiles.js';
import { Season } from '../src/domain/time/calendar.js';
import { advanceClock } from '../src/domain/time/clock.js';
import { passTime } from '../src/domain/time/passTime.js';
import { GAME_HOUR } from '../src/domain/time/timeConfig.js';
import { tendTiles } from '../src/domain/wilds.js';
import { farm, landOf, passDays, startIn, strike, useItem, weedAt } from './support/wildScenario.js';
import { withPracticalLessons } from './support/learned.js';

const FIELD = { column: 16, row: 12 };
const FAR_AWAY = [{ column: 40, row: 17 }];
const WEEDS = [Prop.WEED_SPROUTS, Prop.WEED_GRASS, Prop.WEED_DENSE, Prop.WEED_THICKET];
const area = (left, top, width, height) =>
  Array.from({ length: width * height }, (_, index) => ({
    column: left + (index % width),
    row: top + Math.floor(index / width),
  }));
const block = [...area(24, 29, 9, 2), ...area(22, 26, 7, 2)];

const till = (state, tile = FIELD) => useItem(state, ItemId.HOE, tile).state;
const groundOf = (state, tile = FIELD) => readGround(state, farm)(tile);
const heightOf = (state, tile = FIELD) => WEEDS.indexOf(weedAt(state, tile));
const withItems = (state, ...stacks) => ({
  ...state,
  inventory: addItems(state.inventory, stacks.map(([itemId, quantity]) => ({ itemId, quantity }))).inventory,
});

test('a terra passa por todos os estados, do solo natural ao mato', () => {
  const fresh = createGameState();
  assert.equal(groundOf(fresh), GroundState.NATURAL);
  const tilled = till(fresh);
  assert.equal(groundOf(tilled), GroundState.TILLED);
  const watered = useItem(tilled, ItemId.WATERING_CAN, FIELD).state;
  assert.equal(groundOf(watered), GroundState.WATERED);
  const planted = useItem(watered, ItemId.TURNIP_SEEDS, FIELD).state;
  assert.equal(groundOf(planted), GroundState.PLANTED);
  assert.equal(groundOf(useItem(watered, ItemId.PICKAXE, FIELD).state), GroundState.CLEARED);
  assert.equal(groundOf(passDays(watered, 8)), GroundState.REGROWING);
});

test('três dias de folga: nada nasce antes disso, em nenhuma estação', () => {
  Object.values(Season).forEach((season) => {
    const start = startIn(season);
    const tended = { ...start, wilds: tendTiles(start, block) };
    assert.ok(block.every((tile) => weedAt(passDays(tended, 2.99), tile) === null), season);
  });
});

test('o mato volta aos poucos: brotos, grama, mato alto e, às vezes, moita', () => {
  let state = till(createGameState());
  const seen = [];
  for (let day = 0; day < 25; day += 1) {
    state = passDays(state, 1);
    const height = heightOf(state);
    assert.ok(height >= (seen.at(-1) ?? -1) && height <= (seen.at(-1) ?? -1) + 1, `dia ${day}`);
    seen.push(height);
  }
  assert.ok(seen.includes(0) && seen.includes(1) && seen.includes(2));

  const start = createGameState();
  const wild = passDays({ ...start, wilds: tendTiles(start, block) }, 30);
  const thickets = block.filter((tile) => weedAt(wild, tile) === Prop.WEED_THICKET).length;
  assert.ok(thickets > 0 && thickets < block.length / 2, String(thickets));
});

test('os brotos não aparecem todos no mesmo instante', () => {
  const start = createGameState();
  let state = passDays({ ...start, wilds: tendTiles(start, block) }, 3);
  const counts = new Set();
  for (let hour = 0; hour < 36; hour += 1) {
    counts.add(block.filter((tile) => weedAt(state, tile) !== null).length);
    state = passTime(state, GAME_HOUR);
  }
  assert.ok(counts.size > 5, [...counts].join());
});

test('o verão apressa a mata e o inverno a deixa quase parada', () => {
  const daysToGrass = (season) => {
    let state = till(startIn(season));
    let days = 0;
    while (heightOf(state) < 1) {
      state = passDays(state, 0.25);
      days += 0.25;
    }
    return days;
  };
  const [spring, summer, autumn, winter] = Object.values(Season).map(daysToGrass);
  assert.ok(summer <= spring && spring < autumn && autumn < winter, [spring, summer, autumn, winter].join());
  assert.ok(winter < 28);
});

test('mato que nunca foi terra mexida não aparece: a natureza intocada fica como está', () => {
  const later = passDays(createGameState(), 40);
  assert.deepEqual(landOf(later).props, farm.props);
});

test('dormir, esperar e passar o tempo aos pedacinhos dão no mesmo lugar', () => {
  const start = till(createGameState());
  const total = 9 * 24 * GAME_HOUR;
  const slept = restUntil(start, advanceClock(start.clock, total));
  let waited = start;
  for (let step = 0; step < 900; step += 1) waited = passTime(waited, total / 900);
  assert.equal(weedAt(slept, FIELD), weedAt(waited, FIELD));
  assert.deepEqual([...slept.plots.keys()], [...waited.plots.keys()]);
  assert.ok(Math.abs(slept.wilds.growthMs - waited.wilds.growthMs) < 1);
});

test('planta viva nunca vira mato, nem seca, nem dormindo o inverno inteiro', () => {
  const planted = useItem(till(createGameState()), ItemId.TURNIP_SEEDS, FIELD).state;
  const plots = new Map(planted.plots).set(tileKey(FIELD), {
    moistureMs: 0,
    crop: { cropId: CropId.STRAWBERRY, growthMs: 0 },
  });
  const later = passDays({ ...planted, plots }, 100);
  assert.equal(weedAt(later, FIELD), null);
  assert.equal(later.plots.get(tileKey(FIELD)).crop.cropId, CropId.STRAWBERRY);
});

test('colher conta como cuidado: a folga recomeça', () => {
  const planted = useItem(till(createGameState()), ItemId.TURNIP_SEEDS, FIELD).state;
  const plots = new Map([[tileKey(FIELD), { moistureMs: 0, crop: { cropId: CropId.TURNIP, growthMs: 1e9 } }]]);
  const harvested = useItem(passDays({ ...planted, plots }, 20), null, FIELD);
  assert.equal(harvested.ok, true);
  assert.equal(weedAt(passDays(harvested.state, 2.9), FIELD), null);
});

test('regar um canteiro vazio também conta como cuidado', () => {
  const watered = useItem(passDays(till(createGameState()), 2.5), ItemId.WATERING_CAN, FIELD).state;
  assert.equal(weedAt(passDays(watered, 2.5), FIELD), null);
});

test('nenhum mato fecha passagem', () => {
  const start = createGameState();
  const wild = passDays({ ...start, wilds: tendTiles(start, block) }, 40);
  assert.deepEqual(landOf(wild).solid, farm.solid);
});

test('mato não nasce em construção, na porta dela nem nas entradas da casa', () => {
  const rich = withItems(withPracticalLessons(createGameState()), [ItemId.PLANK, 20], [ItemId.BRICK, 8], [ItemId.NAILS, 4], [ItemId.HAMMER, 1]);
  const place = { map: farm, kind: StructureKind.SHED, column: 22, row: 27, playerTiles: FAR_AWAY };
  const built = build({ ...rich, economy: { ...rich.economy, balance: 500 } }, place);
  assert.equal(built.ok, true);
  const covered = area(22, 25, 6, 3);
  const doorstep = area(24, 28, 2, 1);
  const steps = [{ column: 12, row: 10 }, { column: 11, row: 10 }];
  const tended = { ...built.state, wilds: tendTiles(built.state, [...block, ...doorstep, ...steps]) };
  const wild = passDays(tended, 40);
  [...covered, ...doorstep, ...steps].forEach((tile) => assert.equal(weedAt(wild, tile), null, tileKey(tile)));
  assert.notEqual(weedAt(wild, { column: 28, row: 27 }), null);

  const { buildingId } = built.building;
  const freed = [
    dismantle(wild, buildingId),
    moveBuilding(wild, { ...place, buildingId, column: 28, row: 25 }),
  ];
  freed.forEach((result) => {
    assert.equal(result.ok, true, result.reason);
    [...covered, ...doorstep].forEach((tile) => assert.equal(weedAt(result.state, tile), null, tileKey(tile)));
  });
});

test('terreno limpo de árvore ou pedra também volta a esverdear', () => {
  const tree = { column: 18, row: 13 };
  const { state } = strike(createGameState(), ItemId.AXE, tree, 3);
  assert.equal(groundOf(state, tree), GroundState.CLEARED);
  assert.equal(weedAt(state, tree), null);
  assert.notEqual(weedAt(passDays(state, 9), tree), null);
  assert.equal(landOf(passDays(state, 40)).solid[tree.row][tree.column], false);
});
