import assert from 'node:assert/strict';
import { test } from 'node:test';
import { listFurniture, listWorkshop } from '../src/bag/workshopPage.js';
import { checkPlan } from '../src/bag/workshopPlan.js';
import { makeFrom } from '../src/bag/bagMaking.js';
import { BagAction } from '../src/bag/bagPages.js';
import { FailureReason } from '../src/domain/failureReason.js';
import { FURNITURE, isFurnitureItem } from '../src/domain/home/furniture.js';
import { FurnitureKind } from '../src/domain/home/furnitureKinds.js';
import { findLivingPoints } from '../src/domain/home/homePoints.js';
import { countItem } from '../src/domain/inventory.js';
import { ItemId } from '../src/domain/items.js';
import { PointId } from '../src/domain/pointIds.js';
import { RegionId } from '../src/domain/regionIds.js';
import { describeEditor } from '../src/editor/describeEditor.js';
import { EditRequest, EditorAction } from '../src/editor/editRequests.js';
import { createGameStore } from '../src/gameStore.js';
import { FURNITURE_TEXTS } from '../src/home/furnitureTexts.js';
import { describePlan } from '../src/home/homePictures.js';
import { createSeatSession } from '../src/home/seatSession.js';
import { createLandscape } from '../src/world/landscape.js';
import { editHome } from './support/editorScenario.js';
import { mapAsItStarts, put, readyToExpand, withBag } from './support/homeScenario.js';

const { HOME, FARM, VILLAGE } = RegionId;
const { CHAIR, ROCKING_CHAIR } = FurnitureKind;

test('todo móvel do catálogo tem descrição, tamanho e materiais na bancada', () => {
  const kinds = Object.keys(FURNITURE).filter(isFurnitureItem);
  const options = listFurniture(withBag([]));
  assert.deepEqual(Object.keys(FURNITURE_TEXTS).sort(), [...kinds].sort());
  assert.equal(options.length, kinds.length);
  options.forEach(({ detail, ingredients, isAvailable }) => {
    assert.match(detail, /Ocupa \d×\d/);
    assert.equal(ingredients[0].itemId, ItemId.HAMMER);
    assert.equal(isAvailable, false);
  });
});

test('a página Construir muda com o lugar, e cada escolha respeita onde você está', () => {
  const state = withBag([[CHAIR, 2]]);
  const labelsIn = (regionId) => listWorkshop(state, regionId).map(({ label }) => label);
  assert.equal(labelsIn(HOME)[0], 'Mover móveis');
  assert.equal(labelsIn(FARM)[0], 'Reorganizar a fazenda');
  assert.ok(labelsIn(HOME).includes('Colocar: Cadeira'));
  assert.ok(!labelsIn(VILLAGE).includes('Ampliar casa'));
  const place = { type: EditRequest.PLACE, kind: CHAIR };
  assert.equal(checkPlan(state, HOME, place).ok, true);
  assert.equal(checkPlan(state, FARM, place).reason, FailureReason.NOT_AT_HOME);
  const move = { type: EditRequest.MOVE, id: 'b1' };
  assert.equal(checkPlan(state, HOME, move).reason, FailureReason.AWAY_FROM_HOME);
});

test('fabricar um móvel gasta o material uma vez e entrega na mochila', () => {
  const state = withBag([[ItemId.HAMMER, 1], [ItemId.PLANK, 4], [ItemId.NAILS, 2]]);
  const result = makeFrom(state, { type: BagAction.FURNISH, kind: CHAIR });
  assert.equal(result.ok, true);
  assert.match(result.text, /Cadeira na mochila/);
  assert.equal(countItem(result.state.inventory, ItemId.PLANK), 0);
  assert.equal(makeFrom(result.state, { type: BagAction.FURNISH, kind: CHAIR }).ok, false);
});

test('sentar é só ficar: o texto muda, a partida não', () => {
  const store = createGameStore(withBag([]));
  const before = store.state;
  const seen = [];
  const session = createSeatSession({ store, render: (panel) => seen.push(panel) });
  session.open({ furnitureKind: ROCKING_CHAIR });
  session.choose(0);
  session.choose(0);
  assert.equal(new Set(seen.map(({ text }) => text)).size, 3);
  session.choose(1);
  assert.equal(session.isOpen(), false);
  assert.equal(store.state, before);
});

test('o caderno acompanha a estante, e a paisagem percebe cada mudança', () => {
  const store = createGameStore(withBag([[CHAIR, 1]]));
  const landscape = createLandscape({ regionId: HOME, map: mapAsItStarts(HOME), store });
  const seen = [];
  landscape.onChange((map) => seen.push(map));
  const pointOf = () => findLivingPoints(store.state, HOME).find(({ pointId }) => pointId === PointId.HOME_NOTEBOOK);
  const before = pointOf();
  const shelf = store.state.home.furniture.find(({ furnitureId }) => furnitureId === before.furnitureId);
  const furniture = store.state.home.furniture.map((piece) => (piece === shelf ? { ...piece, column: piece.column + 6 } : piece));
  store.update({ home: { ...store.state.home, furniture } });
  assert.equal(pointOf().x - before.x, 6 * 16);
  landscape.refresh();
  store.update(put(store.state, CHAIR, 25, 14).state);
  landscape.refresh();
  landscape.refresh();
  assert.equal(seen.length, 2);
  assert.equal(seen.at(-1).solid[14][25], true);
});

test('a barra de edição diz em texto se cabe, quanto custa e o que falta', () => {
  const { store, session, view } = editHome(withBag([[CHAIR, 1]]));
  const context = { state: store.state, drawExpansion: () => [], yard: { nameOf: () => 'Cadeira', sizeOf: () => ({ width: 1, depth: 1 }), costOf: () => null } };
  const read = () => describeEditor(view(), context);
  session.open({ type: EditRequest.PLACE, kind: CHAIR });
  session.point({ column: 25, row: 14 });
  assert.equal(read().notice.mark, '✓');
  session.point({ column: 18, row: 16 });
  assert.equal(read().notice.mark, '✕');
  assert.equal(read().buttons.find(({ action }) => action === EditorAction.CONFIRM).isReady, false);
  session.cancel();
  session.openExpansion();
  assert.match(read().notice.text, /Isso se aprende|martelo/i);
  assert.equal(describeEditor(null, context), null);
});

test('a planta mostra o chão novo sem perder os móveis de vista', () => {
  const { home } = readyToExpand(0);
  const inksAt = (level) => new Set(describePlan(home, level).cells.map(({ ink }) => ink));
  assert.equal(inksAt(1).size, inksAt(0).size + 1);
  assert.equal(describePlan(home, 0).pieces.length, describePlan(home, 1).pieces.length);
});
