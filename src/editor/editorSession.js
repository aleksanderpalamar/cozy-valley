import { FailureReason, failure } from '../domain/failureReason.js';
import { includesTile } from '../domain/tiles.js';
import { createCheckOnce } from './checkOnce.js';
import { findGrip } from './findGrip.js';
import { keepInside } from './keepInside.js';
import { EditRequest, EditorMode } from './editRequests.js';

const CLOSED = null;
const { BROWSE, CARRY, EXPAND } = EditorMode;

export const createEditorSession = ({ store, yard, expansion, player, presenter }) => {
  let mode = CLOSED;
  let cursor = null;
  let carried = null;
  let grip = null;
  const checkCarried = createCheckOnce({ store, player, check: yard.check });

  const placeAt = ({ column, row }) => ({
    ...carried,
    column: cursor.column - column,
    row: cursor.row - row,
  });

  const placeCarried = () => placeAt(grip);

  const describeCarry = () => {
    const item = placeCarried();
    return {
      item,
      check: checkCarried(item),
      canTurn: yard.canTurn(item),
      stowing: yard.canStow(item) ? yard.checkStowing(item) : null,
    };
  };

  const describe = () => {
    if (mode === CLOSED) return null;
    const view = { mode, cursor };
    if (mode === EXPAND) return { ...view, plan: expansion.plan() };
    if (mode === CARRY) return { ...view, ...describeCarry() };
    return { ...view, found: yard.findAt(cursor) };
  };

  const render = () => presenter.render(describe());

  const fail = (problem) => presenter.showFailure(problem);

  const browse = () => {
    mode = BROWSE;
    carried = null;
    grip = null;
    render();
  };

  const holdAt = (item, place) => {
    mode = CARRY;
    carried = item;
    grip = place;
    render();
  };

  const add = (request) => {
    const item = yard.createItem(request);
    holdAt(item, { column: Math.floor(yard.sizeOf(item).width / 2), row: 0 });
  };

  const lift = (item) => {
    const lifting = yard.checkLifting(item);
    if (!lifting.ok) return fail(lifting);
    return holdAt(item, { column: cursor.column - item.column, row: cursor.row - item.row });
  };

  const moveTo = (tile) => {
    cursor = keepInside(yard.area, tile);
    render();
  };

  const liftKnown = (id) => {
    const item = yard.findItem(id);
    if (item === null) return fail(failure(FailureReason.NOT_USABLE));
    cursor = { column: item.column, row: item.row };
    return lift(item);
  };

  const settle = () => {
    const item = placeCarried();
    const result = yard.settle(item);
    if (!result.ok) return fail(result);
    store.update(result.state);
    if (yard.canRepeat(item)) render();
    else browse();
    return presenter.showPlaced(item, result.wear ?? null);
  };

  const expand = () => {
    const result = expansion.apply();
    if (!result.ok) return fail(result);
    store.update(result.state);
    mode = CLOSED;
    render();
    return presenter.showExpanded(result);
  };

  const select = () => {
    const item = yard.findAt(cursor);
    return item === null ? fail(failure(FailureReason.NOTHING_HERE)) : lift(item);
  };

  const isGripping = (tile) => mode === CARRY && includesTile(yard.tilesOf(placeCarried()), tile);

  const confirm = () => {
    switch (mode) {
      case CARRY:
        return settle();
      case EXPAND:
        return expand();
      case BROWSE:
        return select();
      default:
        return undefined;
    }
  };

  const openExpansion = () => {
    if (mode !== BROWSE) return;
    mode = EXPAND;
    carried = null;
    render();
  };

  const close = () => {
    if (mode === CLOSED) return;
    mode = CLOSED;
    carried = null;
    render();
  };

  const turnCarried = () => {
    if (!yard.canTurn(carried)) return;
    carried = yard.turn(carried);
    grip = findGrip(yard.sizeOf(carried), grip, (next) => yard.check(placeAt(next)).ok);
    render();
  };

  const turn = () => {
    const found = mode === BROWSE ? yard.findAt(cursor) : null;
    if (found !== null && yard.canTurn(found)) lift(found);
    if (mode === CARRY) turnCarried();
  };

  const stow = () => {
    if (mode !== CARRY || !yard.canStow(carried)) return;
    const stowed = carried;
    const result = yard.stow(stowed);
    if (!result.ok) {
      fail(result);
      return;
    }
    store.update(result.state);
    browse();
    presenter.showStowed(stowed);
  };

  return {
    isOpen: () => mode !== CLOSED,
    get mode() {
      return mode;
    },
    open(request) {
      const [here] = player.tiles;
      cursor = keepInside(yard.area, { column: here.column, row: here.row + 1 });
      browse();
      if (request.type === EditRequest.EXPAND) return openExpansion();
      if (request.type === EditRequest.MOVE) return liftKnown(request.id);
      return request.type === EditRequest.BROWSE ? undefined : add(request);
    },
    openExpansion,
    move: ({ x, y }) => {
      if (mode !== EXPAND) moveTo({ column: cursor.column + x, row: cursor.row + y });
    },
    point(tile) {
      if (mode !== EXPAND) moveTo(tile);
    },
    press(tile) {
      if (mode === EXPAND) return undefined;
      const isSame = isGripping(tile);
      if (!isSame) moveTo(tile);
      return isSame || (mode === BROWSE && yard.findAt(cursor) !== null) ? confirm() : undefined;
    },
    confirm,
    turn,
    stow,
    close,
    cancel() {
      if (mode === BROWSE) close();
      else if (mode !== CLOSED) browse();
    },
    refresh: render,
  };
};
