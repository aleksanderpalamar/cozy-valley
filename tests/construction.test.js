import assert from 'node:assert/strict';
import { test } from 'node:test';
import {
  build,
  checkPlacement,
  dismantle,
  moveBuilding,
  resolveAnchor,
} from '../src/domain/construction.js';
import { Direction } from '../src/domain/direction.js';
import { findDoors, resolveTripArrival } from '../src/domain/doors.js';
import { FailureReason } from '../src/domain/failureReason.js';
import { createGameState } from '../src/domain/gameState.js';
import { addItems, countItem } from '../src/domain/inventory.js';
import { ItemId } from '../src/domain/items.js';
import { resolveLand } from '../src/domain/land.js';
import { REGIONS, RegionId, createRegionMap } from '../src/domain/regions.js';
import { STRUCTURES, StructureKind, coveredTiles, doorstepTiles } from '../src/domain/structures.js';
import { withPracticalLessons } from './support/learned.js';

const { FENCE, GATE, SHED, COOP } = StructureKind;
const { FARM } = RegionId;
const { map } = createRegionMap(FARM);
const away = [{ column: 40, row: 17 }];
const meadow = { column: 22, row: 26 };

const richState = () => {
  const state = withPracticalLessons(createGameState());
  const inventory = addItems(state.inventory, [
    { itemId: ItemId.PLANK, quantity: 99 },
    { itemId: ItemId.BRICK, quantity: 40 },
    { itemId: ItemId.NAILS, quantity: 20 },
    { itemId: ItemId.ROPE, quantity: 9 },
    { itemId: ItemId.HAMMER, quantity: 1 },
  ]).inventory;
  return { ...state, inventory, economy: { ...state.economy, balance: 900 } };
};

const check = (state, kind, anchor, options = {}) =>
  checkPlacement(state, { map, kind, ...anchor, playerTiles: away, ...options });
const place = (state, kind, anchor, options = {}) =>
  build(state, { map, kind, ...anchor, playerTiles: away, ...options });
const placeAll = (state, kind, anchors) =>
  anchors.reduce((current, anchor) => {
    const result = place(current, kind, anchor);
    assert.equal(result.ok, true, `${anchor.column},${anchor.row}: ${result.reason}`);
    return result.state;
  }, state);

test('construir cobra materiais e moedas uma única vez e ocupa o terreno', () => {
  const state = richState();
  const { ok, state: built } = place(state, SHED, meadow);
  assert.equal(ok, true);
  const { materials, coins } = STRUCTURES[SHED];
  materials.forEach(({ itemId, quantity }) =>
    assert.equal(countItem(built.inventory, itemId), countItem(state.inventory, itemId) - quantity),
  );
  assert.equal(built.economy.balance, state.economy.balance - coins);
  const { solid } = resolveLand(map, FARM, built);
  coveredTiles({ kind: SHED, ...meadow }).forEach(({ column, row }) =>
    assert.equal(solid[row][column], true),
  );
  assert.equal(state.homestead.buildings.length, 0);
});

test('sem materiais ou moedas nada é construído nem cobrado', () => {
  const start = withPracticalLessons(createGameState());
  const { inventory } = addItems(start.inventory, [{ itemId: ItemId.HAMMER, quantity: 1 }]);
  const poor = { ...start, inventory };
  assert.equal(place(poor, SHED, meadow).reason, FailureReason.MISSING_INGREDIENTS);
  const broke = { ...richState(), economy: { ...poor.economy, balance: 0 } };
  assert.equal(place(broke, SHED, meadow).reason, FailureReason.NOT_ENOUGH_COINS);
});

const refusals = [
  ['fora da propriedade', FENCE, { column: 46, row: 19 }, FailureReason.OUTSIDE_PROPERTY],
  ['na água', FENCE, { column: 12, row: 23 }, FailureReason.OCCUPIED],
  ['sobre uma árvore', FENCE, { column: 18, row: 13 }, FailureReason.OCCUPIED],
  ['sobre a casa', SHED, { column: 8, row: 9 }, FailureReason.OCCUPIED],
  ['em um caminho', FENCE, { column: 20, row: 18 }, FailureReason.ON_PATH],
  ['no ponto inicial do mapa', FENCE, { ...map.spawn }, FailureReason.BLOCKS_ENTRANCE],
  ['diante da pedra da fazenda', FENCE, { column: 21, row: 23 }, FailureReason.BLOCKS_ENTRANCE],
];
for (const [description, kind, anchor, reason] of refusals) {
  test(`posição inválida: ${description}`, () => {
    assert.deepEqual(check(richState(), kind, anchor), { ok: false, reason });
  });
}

test('não constrói sobre a personagem, plantações, coletas pendentes ou outra construção', () => {
  const state = richState();
  assert.equal(
    check(state, FENCE, meadow, { playerTiles: [meadow] }).reason,
    FailureReason.ON_PLAYER,
  );
  const plots = new Map([[`${meadow.column},${meadow.row}`, { moistureMs: 0, crop: null }]]);
  assert.equal(check({ ...state, plots }, FENCE, meadow).reason, FailureReason.ON_CROP);
  const twig = map.props.find(({ type }) => type === 'twig');
  assert.equal(check(state, FENCE, twig).reason, FailureReason.OCCUPIED);
  const gated = placeAll(state, GATE, [meadow]);
  assert.equal(check(gated, FENCE, meadow).reason, FailureReason.OCCUPIED);
});

test('a entrada de cada construção fica sempre livre', () => {
  const built = placeAll(richState(), SHED, [meadow]);
  const [step] = doorstepTiles({ kind: SHED, ...meadow });
  assert.equal(check(built, FENCE, step).reason, FailureReason.BLOCKS_ENTRANCE);
  const walled = placeAll(richState(), FENCE, [step]);
  assert.equal(check(walled, SHED, meadow).reason, FailureReason.NO_DOORSTEP);
});

test('algo antigo diante de um ponto de interesse não impede novas construções', () => {
  const mailboxFront = { column: 13, row: 12 };
  assert.equal(check(richState(), FENCE, mailboxFront).reason, FailureReason.BLOCKS_ENTRANCE);
  const state = richState();
  const buildings = [
    { buildingId: 'b1', kind: FENCE, ...mailboxFront, storage: [], feed: 0 },
  ];
  const old = { ...state, homestead: { ...state.homestead, buildings, lastId: 1 } };
  assert.equal(check(old, FENCE, meadow).ok, true);
});

const ring = ({ column, row }) =>
  [-1, 0, 1].flatMap((x) =>
    [-1, 0, 1].map((y) => ({ column: column + x, row: row + y })),
  ).filter((tile) => tile.column !== column || tile.row !== row);

test('uma cerca não prende a personagem; um portão mantém a passagem', () => {
  const tiles = ring({ column: 24, row: 25 });
  const inside = [{ column: 24, row: 25 }];
  const side = { column: 25, row: 25 };
  const closed = tiles.reduce(
    (state, tile) => place(state, FENCE, tile, { playerTiles: inside }).state ?? state,
    richState(),
  );
  assert.equal(closed.homestead.buildings.length, tiles.length - 1);
  assert.equal(check(closed, FENCE, side).ok, true);

  const open = tiles
    .filter((tile) => tile.column !== side.column || tile.row !== side.row)
    .reduce((state, tile) => place(state, FENCE, tile, { playerTiles: inside }).state, richState());
  assert.equal(check(open, FENCE, side, { playerTiles: inside }).reason, FailureReason.CLOSES_PATH);
  assert.equal(check(open, GATE, side, { playerTiles: inside }).ok, true);
});

test('há um limite de galpões e galinheiros', () => {
  const full = Array.from({ length: STRUCTURES[COOP].limit }, (_, index) => ({
    buildingId: `b${index + 1}`,
    kind: COOP,
    column: 0,
    row: 0,
    storage: [],
    feed: 0,
  }));
  const state = { ...richState(), homestead: { buildings: full, animals: [], lastId: 3 } };
  assert.equal(place(state, COOP, meadow).reason, FailureReason.LIMIT_REACHED);
});

test('desmontar devolve os materiais; galpão com coisas dentro não é desmontado', () => {
  const state = richState();
  const fenced = placeAll(state, FENCE, [meadow]);
  const [{ buildingId }] = fenced.homestead.buildings;
  assert.equal(dismantle(fenced, buildingId).reason, FailureReason.TOO_HEAVY);
  const light = { ...fenced, inventory: createGameState().inventory };
  const cleared = dismantle(light, buildingId);
  assert.equal(countItem(cleared.state.inventory, ItemId.PLANK), 1);
  assert.deepEqual(cleared.state.homestead.buildings, []);

  const shed = placeAll(state, SHED, [meadow]);
  const [building] = shed.homestead.buildings;
  const storage = building.storage.with(0, { itemId: ItemId.EGG, quantity: 1 });
  const stocked = {
    ...shed,
    homestead: { ...shed.homestead, buildings: [{ ...building, storage }] },
  };
  assert.equal(dismantle(stocked, building.buildingId).reason, FailureReason.NOT_EMPTY);
});

test('mudar uma construção de lugar é de graça, preserva o conteúdo e ignora a posição antiga', () => {
  const shed = placeAll(richState(), SHED, [meadow]);
  const [{ buildingId }] = shed.homestead.buildings;
  const target = { column: meadow.column + 1, row: meadow.row };
  const moved = moveBuilding(shed, { map, buildingId, ...target, playerTiles: away });
  assert.equal(moved.ok, true);
  assert.deepEqual(moved.state.inventory, shed.inventory);
  assert.equal(moved.state.homestead.buildings[0].column, target.column);
  assert.equal(moved.state.homestead.buildings[0].buildingId, buildingId);
});

test('a prévia fica à frente da personagem em qualquer direção', () => {
  const front = { column: 10, row: 10 };
  Object.values(Direction).forEach((facing) =>
    [FENCE, SHED, COOP].forEach((kind) => {
      const tiles = coveredTiles({ kind, ...resolveAnchor(kind, front, facing) });
      assert.ok(tiles.some(({ column, row }) => column === 10 && row === 10), `${kind} ${facing}`);
    }),
  );
  const shed = coveredTiles({ kind: SHED, ...resolveAnchor(SHED, front, Direction.UP) });
  assert.equal(Math.max(...shed.map(({ row }) => row)), 10);
});

test('cada galpão tem a própria porta, e a saída devolve à mesma construção', () => {
  const other = { column: 30, row: 26 };
  const built = placeAll(richState(), SHED, [meadow, other]);
  const farm = resolveLand(map, FARM, built);
  const doors = findDoors(FARM, farm).filter(({ destination }) => destination.regionId === RegionId.SHED);
  assert.equal(doors.length, 2);
  doors.forEach((door) => {
    const inside = createRegionMap(RegionId.SHED).map;
    const [exit] = findDoors(RegionId.SHED, inside, door.destination.buildingId);
    assert.equal(exit.destination.regionId, FARM);
    const back = resolveTripArrival(FARM, farm, exit.destination);
    assert.deepEqual(back, door.arrival);
  });
  assert.equal(REGIONS[RegionId.SHED].interior.outsideId, FARM);
});
