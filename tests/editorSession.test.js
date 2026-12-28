import assert from 'node:assert/strict';
import { test } from 'node:test';
import { Direction } from '../src/domain/direction.js';
import { FailureReason } from '../src/domain/failureReason.js';
import { FurnitureKind } from '../src/domain/home/furnitureKinds.js';
import { countItem } from '../src/domain/inventory.js';
import { ItemId } from '../src/domain/items.js';
import { StructureKind } from '../src/domain/structures.js';
import { createCursorPace } from '../src/editor/cursorPace.js';
import { EditRequest, EditorMode } from '../src/editor/editRequests.js';
import { editFarm, editHome } from './support/editorScenario.js';
import { shedAt, withBuildings } from './support/homesteadScenario.js';
import { readyToExpand, withBag } from './support/homeScenario.js';

const { FENCE, SHED } = StructureKind;
const { CHAIR, TABLE } = FurnitureKind;

test('a cerca segue na mão até acabar o material, e cada uma é cobrada uma vez', () => {
  const { store, session, seen, view } = editFarm([[ItemId.PLANK, 2], [ItemId.HAMMER, 1]]);
  session.open({ type: EditRequest.BUILD, kind: FENCE });
  assert.equal(view().check.ok, true);
  session.confirm();
  assert.equal(session.mode, EditorMode.CARRY);
  assert.equal(view().check.reason, FailureReason.OCCUPIED);
  session.confirm();
  assert.deepEqual(seen.failures, [FailureReason.OCCUPIED]);
  assert.equal(countItem(store.state.inventory, ItemId.PLANK), 1);
  session.move({ x: 1, y: 0 });
  session.confirm();
  assert.equal(session.mode, EditorMode.BROWSE);
  assert.equal(store.state.homestead.buildings.length, 2);
  assert.equal(session.isOpen(), true);
});

test('olhar, mirar, errar e desistir não muda nada da partida', () => {
  const { store, session } = editFarm([[ItemId.PLANK, 2], [ItemId.HAMMER, 1]], withBuildings([shedAt(30, 26)]));
  const before = store.state;
  session.open({ type: EditRequest.BUILD, kind: FENCE });
  session.point({ column: 11, row: 8 });
  session.confirm();
  session.cancel();
  session.open({ type: EditRequest.MOVE, id: 'b1' });
  session.move({ x: 2, y: 2 });
  session.cancel();
  session.openExpansion();
  session.confirm();
  session.cancel();
  session.cancel();
  assert.equal(session.isOpen(), false);
  assert.equal(store.state, before);
});

test('mudar o galpão de lugar mantém a identidade e o que há dentro, sem gastar energia', () => {
  const { store, session } = editFarm([], withBuildings([shedAt(30, 26)]));
  const { stamina } = store.state;
  session.open({ type: EditRequest.MOVE, id: 'b1' });
  session.point({ column: 22, row: 26 });
  session.confirm();
  const [shed] = store.state.homestead.buildings;
  assert.deepEqual([shed.buildingId, shed.kind, shed.column, shed.row], ['b1', SHED, 22, 26]);
  assert.equal(store.state.stamina, stamina);
  assert.equal(session.mode, EditorMode.BROWSE);
});

test('uma cerca que já existe também pode mudar de lugar, de graça', () => {
  const fence = { ...shedAt(28, 28), kind: FENCE, storage: [] };
  const { store, session } = editFarm([], withBuildings([fence]));
  session.open({ type: EditRequest.BROWSE });
  session.press({ column: 28, row: 28 });
  assert.equal(session.mode, EditorMode.CARRY);
  session.press({ column: 30, row: 28 });
  assert.equal(store.state.homestead.buildings[0].column, 28);
  session.press({ column: 30, row: 28 });
  assert.equal(store.state.homestead.buildings[0].column, 30);
});

test('dentro de casa, o mesmo modo pega, gira e solta um móvel', () => {
  const { store, session, view } = editHome(withBag([]));
  session.open({ type: EditRequest.BROWSE });
  session.point({ column: 18, row: 16 });
  assert.equal(view().found.kind, TABLE);
  session.confirm();
  session.turn();
  assert.equal(view().item.facing, Direction.RIGHT);
  session.point({ column: 25, row: 15 });
  assert.equal(view().check.ok, true);
  session.confirm();
  const table = store.state.home.furniture.find(({ kind }) => kind === TABLE);
  assert.deepEqual([table.furnitureId, table.column, table.row, table.facing], ['heirloom-table', 25, 15, 'right']);
});

test('colocar um móvel da mochila e guardar de volta não perde nem duplica', () => {
  const { store, session, seen } = editHome(withBag([[CHAIR, 1]]));
  const count = store.state.home.furniture.length;
  session.open({ type: EditRequest.PLACE, kind: CHAIR, slotIndex: 0 });
  session.point({ column: 25, row: 14 });
  session.confirm();
  assert.equal(countItem(store.state.inventory, CHAIR), 0);
  assert.equal(store.state.home.furniture.length, count + 1);
  session.press({ column: 25, row: 14 });
  session.stow();
  assert.equal(countItem(store.state.inventory, CHAIR), 1);
  assert.equal(store.state.home.furniture.length, count);
  assert.equal(seen.stowed.length, 1);
});

test('o que não pode ser guardado diz por quê e continua na mão', () => {
  const { session, seen, view } = editHome(withBag([]));
  session.open({ type: EditRequest.BROWSE });
  session.press({ column: 18, row: 11 });
  assert.equal(view().stowing.ok, false);
  session.stow();
  assert.deepEqual(seen.failures, [FailureReason.TREASURED]);
  assert.equal(session.mode, EditorMode.CARRY);
  session.cancel();
  session.press({ column: 22, row: 16 });
  session.confirm();
  assert.equal(seen.failures.at(-1), FailureReason.NOTHING_HERE);
});

test('a ampliação só acontece depois de confirmar, e fecha a edição', () => {
  const { store, session, seen, view } = editHome(readyToExpand(0));
  session.open({ type: EditRequest.EXPAND });
  assert.equal(view().plan.check.ok, true);
  assert.equal(store.state.home.level, 0);
  session.confirm();
  assert.equal(store.state.home.level, 1);
  assert.equal(session.isOpen(), false);
  assert.equal(seen.expanded.length, 1);
});

test('o cursor anda um passo por toque e repete enquanto a direção fica apertada', () => {
  const pace = createCursorPace();
  const right = { left: false, right: true, up: false, down: false };
  const still = { ...right, right: false };
  assert.deepEqual(pace.advance(right, 16), { x: 1, y: 0 });
  assert.equal(pace.advance(right, 100), null);
  assert.deepEqual(pace.advance(right, 200), { x: 1, y: 0 });
  assert.equal(pace.advance(still, 16), null);
  assert.deepEqual(pace.advance(right, 1), { x: 1, y: 0 });
});
