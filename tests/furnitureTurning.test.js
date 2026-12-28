import assert from 'node:assert/strict';
import { test } from 'node:test';
import { Direction } from '../src/domain/direction.js';
import { FailureReason } from '../src/domain/failureReason.js';
import { FixtureId, findFixtures } from '../src/domain/fixtures.js';
import { movePiece } from '../src/domain/home/arrange.js';
import { frontTilesOf } from '../src/domain/home/front.js';
import { FURNITURE, Layer } from '../src/domain/home/furniture.js';
import { FurnitureKind, HeirloomKind } from '../src/domain/home/furnitureKinds.js';
import { homeMapOf } from '../src/domain/home/homeMap.js';
import { findLivingPoints } from '../src/domain/home/homePoints.js';
import { findIndoorLights } from '../src/domain/nightLights.js';
import { PointId } from '../src/domain/pointIds.js';
import { EditRequest, EditorMode } from '../src/editor/editRequests.js';
import { drawPiece, isPainted } from '../src/home/art/furnitureSheet.js';
import { describeEditor } from '../src/editor/describeEditor.js';
import { captureSaveData } from '../src/saves/saveData.js';
import { isValidSaveData } from '../src/saves/saveSchema.js';
import { createFurnitureRoom } from '../src/editor/furnitureRoom.js';
import { editHome } from './support/editorScenario.js';
import { withBag } from './support/homeScenario.js';

const { DOWN, LEFT, RIGHT, UP } = Direction;
const DIRECTIONAL = [
  FurnitureKind.BED,
  FurnitureKind.CHAIR,
  FurnitureKind.CHEST,
  FurnitureKind.BOOKSHELF,
  FurnitureKind.WARDROBE,
  FurnitureKind.ROCKING_CHAIR,
  FurnitureKind.CLAY_FILTER,
  HeirloomKind.STOVE,
  HeirloomKind.DRESSER,
];

const move = (state, furnitureId, column, row, facing) =>
  movePiece(state, { furnitureId, column, row, facing, playerTiles: [] });

test('tudo o que tem frente vira para os quatro lados, com um desenho para cada um', () => {
  DIRECTIONAL.forEach((kind) => assert.deepEqual([...FURNITURE[kind].turns].sort(), [DOWN, LEFT, RIGHT, UP].sort(), kind));
  Object.entries(FURNITURE).forEach(([kind, { turns }]) =>
    turns.filter((facing) => facing !== DOWN).forEach((facing) => assert.ok(isPainted({ kind, facing }), `${kind} ${facing}`)),
  );
  DIRECTIONAL.forEach((kind) => {
    const grids = [LEFT, UP, RIGHT].map((facing) => drawPiece({ kind, facing }).cells.join());
    assert.equal(new Set(grids).size, 3, kind);
  });
});

test('nenhum lado de nenhuma peça fica invisível', () => {
  Object.entries(FURNITURE).forEach(([kind, { turns }]) =>
    turns
      .filter((facing) => isPainted({ kind, facing }))
      .forEach((facing) => assert.ok(drawPiece({ kind, facing }).cells.some((cell) => cell !== null), `${kind} ${facing}`)),
  );
});

test('a frente acompanha o giro, e ela não pode ficar contra a parede', () => {
  const stove = { kind: HeirloomKind.STOVE, column: 5, row: 9 };
  assert.deepEqual(frontTilesOf({ ...stove, facing: RIGHT }), [{ column: 6, row: 9 }, { column: 6, row: 8 }]);
  assert.deepEqual(frontTilesOf({ ...stove, facing: UP }), [{ column: 5, row: 8 }, { column: 6, row: 8 }]);
  const state = withBag([]);
  assert.equal(move(state, 'heirloom-stove', 18, 11, UP).reason, FailureReason.CUTS_ACCESS);
  assert.equal(move(state, 'home', 16, 14, LEFT).reason, FailureReason.CUTS_ACCESS);
  assert.equal(move(state, 'home', 16, 14, RIGHT).ok, true);
});

test('fogão, cama, caderno e luz continuam funcionando depois de girar', () => {
  const turned = [
    ['heirloom-stove', 24, 15, RIGHT],
    ['heirloom-bed', 25, 17, LEFT],
    ['heirloom-bookshelf', 16, 12, RIGHT],
  ].reduce((state, step) => {
    const result = move(state, ...step);
    assert.equal(result.ok, true, `${step[0]} ${result.reason}`);
    return result.state;
  }, withBag([]));
  const map = homeMapOf(turned.home);
  const areaOf = (wanted) => findFixtures(map, 'home').find(({ fixtureId }) => fixtureId === wanted).area;
  assert.deepEqual([areaOf(FixtureId.STOVE).right - areaOf(FixtureId.STOVE).left, areaOf(FixtureId.STOVE).bottom - areaOf(FixtureId.STOVE).top], [16, 32]);
  assert.equal(areaOf(FixtureId.BED).right - areaOf(FixtureId.BED).left, 48);
  const notebook = findLivingPoints(turned, 'home').find(({ pointId }) => pointId === PointId.HOME_NOTEBOOK);
  assert.deepEqual([notebook.x, notebook.y], [17.5 * 16, 12 * 16]);
  assert.ok(findIndoorLights(map).some(({ x }) => x === 24.5 * 16));
  assert.equal(isValidSaveData(JSON.parse(JSON.stringify(captureSaveData(turned)))), true);
});

test('girar direto no lugar pega a peça, procura onde ela cabe e espera a confirmação', () => {
  const { store, session, view } = editHome(withBag([]));
  const before = store.state;
  session.open({ type: EditRequest.BROWSE });
  session.point({ column: 25, row: 11 });
  session.turn();
  assert.equal(session.mode, EditorMode.CARRY);
  assert.equal(view().item.facing, LEFT);
  assert.equal(view().check.ok, true);
  assert.equal(store.state, before);
  session.confirm();
  const dresser = store.state.home.furniture.find(({ kind }) => kind === HeirloomKind.DRESSER);
  assert.equal(dresser.facing, LEFT);
});

test('cancelar o giro devolve a peça como estava', () => {
  const { store, session } = editHome(withBag([]));
  const before = store.state;
  session.open({ type: EditRequest.MOVE, id: 'heirloom-bed' });
  session.turn();
  session.turn();
  session.cancel();
  assert.equal(store.state, before);
});

test('a barra oferece o giro ou explica por que a peça não gira', () => {
  const { store, session, view } = editHome(withBag([]));
  const yard = createFurnitureRoom({ store, player: { tiles: [] } });
  const read = () => describeEditor(view(), { state: store.state, yard, drawExpansion: () => [] });
  const labels = () => read().buttons.map(({ label }) => label);
  session.open({ type: EditRequest.BROWSE });
  session.point({ column: 28, row: 14 });
  assert.ok(labels().includes('Girar'));
  session.point({ column: 29, row: 17 });
  assert.ok(!labels().includes('Girar'));
  assert.match(read().notice.text, /igual de todos os lados/);
  assert.equal(FURNITURE[FurnitureKind.PAINTING].layer, Layer.WALL);
});
