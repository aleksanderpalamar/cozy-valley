import assert from 'node:assert/strict';
import { test } from 'node:test';
import { createGameState } from '../src/domain/gameState.js';
import { listMisplaced } from '../src/domain/home/checkPiece.js';
import { FURNITURE, Layer, footprintOf, nextFacing, sizeOf } from '../src/domain/home/furniture.js';
import { FurnitureKind } from '../src/domain/home/furnitureKinds.js';
import { createHome } from '../src/domain/home/heirlooms.js';
import { isEasyToReach } from '../src/domain/home/homeAccess.js';
import { homeMapOf, homeShellOf } from '../src/domain/home/homeMap.js';
import { HOUSE, RESIDENCES, annexTiles, listAnnexes } from '../src/domain/home/residences.js';
import { ITEM_WEIGHTS } from '../src/domain/itemWeights.js';
import { resolveLand } from '../src/domain/land.js';
import { lessonForFurniture } from '../src/domain/library/lessons.js';
import { isOnProperty, PROPERTY_ID } from '../src/domain/property.js';
import { Prop } from '../src/domain/props.js';
import { regionMapOf } from '../src/domain/regionMaps.js';
import { Terrain } from '../src/domain/terrain.js';
import { tileKey } from '../src/domain/tiles.js';
import { ITEM_CATALOG } from '../src/itemCatalog.js';

const LEVELS = RESIDENCES.map((_, level) => level);
const at = (level) => ({ ...createHome(), level });
const floorOf = (level) =>
  homeShellOf({ level }).terrain.flat().filter((terrain) => terrain === Terrain.FLOOR).length;
const windowsOf = (level) =>
  homeShellOf({ level }).props.filter(({ type }) => type === Prop.WINDOW).length;

test('a casa tem três configurações, e cada ampliação dá mais chão de verdade', () => {
  assert.deepEqual(LEVELS.map(floorOf), [112, 160, 226]);
  LEVELS.slice(1).forEach((level) => {
    const smaller = homeShellOf({ level: level - 1 }).terrain;
    const bigger = homeShellOf({ level }).terrain;
    smaller.forEach((cells, row) =>
      cells.forEach((terrain, column) => {
        if (terrain === Terrain.FLOOR) assert.equal(bigger[row][column], Terrain.FLOOR);
      }),
    );
  });
});

test('fachada e interior contam a mesma casa: cada ala tem as janelas do seu cômodo', () => {
  assert.equal(windowsOf(0), HOUSE.windows);
  LEVELS.slice(1).forEach((level) => {
    assert.equal(windowsOf(level) - windowsOf(level - 1), RESIDENCES[level].annex.windows);
  });
});

test('as alas ficam no terreno da família, encostadas na casa e sem se sobrepor', () => {
  const annexes = listAnnexes({ level: LEVELS.at(-1) });
  let edge = HOUSE.column;
  annexes.forEach(({ column, row, width }) => {
    assert.deepEqual([column + width, row], [edge, HOUSE.row]);
    edge = column;
  });
  const tiles = annexes.flatMap(annexTiles);
  assert.equal(new Set(tiles.map(tileKey)).size, tiles.length);
  assert.ok(tiles.every((tile) => isOnProperty(PROPERTY_ID, tile)));
});

test('do lado de fora, cada ampliação ocupa chão e cobre o mato que havia ali', () => {
  const state = createGameState();
  LEVELS.forEach((level) => {
    const { solid, props } = resolveLand(regionMapOf(PROPERTY_ID), PROPERTY_ID, { ...state, home: at(level) });
    const annexes = listAnnexes({ level });
    annexes.flatMap(annexTiles).forEach(({ column, row }) => assert.equal(solid[row][column], true));
    assert.deepEqual(
      props.filter(({ type }) => annexes.some(({ prop }) => prop === type)).length,
      annexes.length,
    );
  });
});

test('os móveis do avô continuam válidos e acessíveis em qualquer tamanho de casa', () => {
  LEVELS.forEach((level) => {
    assert.deepEqual(listMisplaced(at(level)), []);
    assert.equal(isEasyToReach(at(level)), true);
  });
});

test('o mapa da casa só é refeito quando a casa muda', () => {
  const home = createHome();
  assert.equal(homeMapOf(home), homeMapOf(home));
  assert.notEqual(homeMapOf(home), homeMapOf({ ...home, furniture: home.furniture.slice(1) }));
});

test('todo móvel do catálogo tem nome, peso, ícone, material e capítulo que o ensina', () => {
  Object.values(FurnitureKind).forEach((kind) => {
    const { width, depth, weight, materials, turns, layer } = FURNITURE[kind];
    assert.ok(width > 0 && depth > 0 && turns.length > 0, kind);
    assert.ok(Object.values(Layer).includes(layer), kind);
    assert.equal(ITEM_WEIGHTS[kind], weight);
    assert.ok(ITEM_CATALOG[kind].name.length > 0, kind);
    assert.ok(materials.length > 0, kind);
    assert.notEqual(lessonForFurniture(kind), null, kind);
  });
});

test('girar troca largura por profundidade e volta ao começo', () => {
  const table = { kind: FurnitureKind.TABLE, column: 5, row: 9, facing: 'down' };
  const turned = { ...table, facing: nextFacing(table) };
  assert.deepEqual([sizeOf(table), sizeOf(turned)], [{ width: 2, depth: 1 }, { width: 1, depth: 2 }]);
  assert.deepEqual(footprintOf(turned).map(tileKey), ['5,9', '5,8']);
  assert.equal(nextFacing(turned), 'down');
});
