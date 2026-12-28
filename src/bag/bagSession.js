import { findChest } from '../domain/chests.js';
import { checkCosts } from '../domain/construction.js';
import { consumeAt, describeUse } from '../domain/consume.js';
import { FailureReason, failure } from '../domain/failureReason.js';
import { capacityOf, describeLoad } from '../domain/load.js';
import { PROPERTY_ID } from '../domain/property.js';
import { swapSlots } from '../domain/storage.js';
import { describeKitchen } from '../cooking/kitchenPage.js';
import { describeMeal, warnAboutRaw } from '../eating/describeMeal.js';
import { createRawCaution } from '../eating/rawCaution.js';
import { describeSeed } from '../farming/describeSeed.js';
import { describeFailure } from '../library/lessonGuide.js';
import { listNotebook } from '../library/notebook.js';
import { describeToday, listCrops } from './almanac.js';
import { BagAction, listRecipes, listStructures } from './bagPages.js';
import { BagPage } from './bagPage.js';
import { PAGE_TEXTS, describeTransfer } from './bagTexts.js';
import { isMaking, makeFrom } from './bagMaking.js';
import { transferStack } from './bagTransfer.js';

export { BagPage };

export const GRID_COLUMNS = 6;

const CYCLE = Object.freeze([BagPage.ITEMS, BagPage.CRAFT, BagPage.BUILD, BagPage.ALMANAC]);
const CLOSED = null;

export const createBagSession = ({ store, regionId, render, onBuild, onConsume = () => {}, rollLuck = Math.random }) => {
  let view = CLOSED;
  let chestId = null;
  const caution = createRawCaution();

  const describeChest = (slots) => {
    const chest = findChest(store.state, chestId);
    if (chest === null) return { slots, storage: [] };
    return {
      slots,
      storage: chest.slots,
      chestLoad: describeLoad(chest.slots, chest.capacity),
    };
  };

  const describeMealAt = ({ slots, selected }) =>
    slots ? describeUse(store.state, selected) : null;

  const describe = (page) => {
    const { inventory } = store.state;
    switch (page) {
      case BagPage.CRAFT:
        return { options: listRecipes(store.state) };
      case BagPage.BUILD:
        return { options: listStructures(store.state, regionId) };
      case BagPage.ALMANAC:
        return {
          options: [...listCrops(store.state), ...listNotebook(store.state)],
          text: describeToday(store.state),
        };
      case BagPage.COOK:
        return describeKitchen(store.state);
      case BagPage.CHEST:
        return describeChest(inventory);
      default:
        return { slots: inventory, storage: [] };
    }
  };

  const describeSeedAt = ({ slots, storage, selected }) => {
    const slot = slots ? [...slots, ...storage][selected] : null;
    return slot ? describeSeed(store.state, slot.itemId) : null;
  };

  const show = (page, changes = {}) => {
    view = {
      page,
      selected: 0,
      held: null,
      isError: false,
      text: PAGE_TEXTS[page],
      load: describeLoad(store.state.inventory, capacityOf(store.state)),
      ...describe(page),
      ...changes,
    };
    view.meal = describeMealAt(view);
    view.seed = describeSeedAt(view);
    render(view);
  };

  const close = () => {
    if (!view) return;
    view = CLOSED;
    render(view);
  };

  const fail = (problem, selected) =>
    show(view.page, {
      selected,
      text: describeFailure(store.state, problem),
      isError: true,
    });

  const make = (action, selected) => {
    const result = makeFrom(store.state, action);
    if (!result.ok) return fail(result, selected);
    store.update(result.state);
    return show(view.page, { selected, text: result.text });
  };

  const checkPlan = ({ type, kind }) => {
    if (regionId !== PROPERTY_ID) return failure(FailureReason.AWAY_FROM_HOME);
    return type === BagAction.MOVE ? { ok: true } : checkCosts(store.state, kind);
  };

  const plan = (action, selected) => {
    const check = checkPlan(action);
    if (!check.ok) return fail(check, selected);
    close();
    return onBuild({ kind: action.kind, buildingId: action.buildingId });
  };

  const chooseOption = (index) => {
    const action = view.options[index]?.action;
    if (!action) return show(view.page, { selected: index });
    return isMaking(action) ? make(action, index) : plan(action, index);
  };

  const arrange = (index) => {
    if (view.held === null) {
      show(view.page, { selected: index, held: view.slots[index] ? index : null });
      return;
    }
    store.update({ inventory: swapSlots(store.state.inventory, view.held, index) });
    show(view.page, { selected: index });
  };

  const transfer = (index) => {
    const result = transferStack(store.state, chestId, index);
    if (!result.ok) return fail(result, index);
    store.update(result.state);
    return show(BagPage.CHEST, { selected: index, text: describeTransfer(result) });
  };

  const eatSelected = () => {
    if (!view || view.meal === null) return undefined;
    const { selected } = view;
    const result = consumeAt(store.state, selected, rollLuck());
    if (!result.ok) return fail(result, selected);
    if (caution.stops(result.itemId)) {
      return show(view.page, { selected, text: warnAboutRaw(result.itemId), isError: true });
    }
    store.update(result.state);
    onConsume(result);
    return show(view.page, { selected, text: describeMeal(result) });
  };

  const choose = (index) => {
    if (!view) return undefined;
    if (view.options) return chooseOption(index);
    return view.page === BagPage.CHEST ? transfer(index) : arrange(index);
  };

  const move = (step) => {
    const length = view.options?.length ?? view.slots.length + view.storage.length;
    show(view.page, { held: view.held, selected: (view.selected + step + length) % length });
  };

  const nextPage = () => {
    if (view) show(CYCLE[(CYCLE.indexOf(view.page) + 1) % CYCLE.length]);
  };

  return {
    isOpen: () => view !== CLOSED,
    open: (page) => show(page),
    openChest(buildingId) {
      chestId = buildingId;
      show(BagPage.CHEST);
    },
    toggle: () => (view ? close() : show(BagPage.ITEMS)),
    close,
    choose,
    eat: eatSelected,
    confirm: () => choose(view?.selected),
    nextPage,
    navigate(step) {
      if (view) move(view.options ? step : step * GRID_COLUMNS);
    },
    turn(step) {
      if (view && !view.options) move(step);
    },
  };
};
