import { consumeAt, describeUse } from '../domain/consume.js';
import { capacityOf, describeLoad } from '../domain/load.js';
import { swapSlots } from '../domain/storage.js';
import { describeKitchen } from '../cooking/kitchenPage.js';
import { describeMeal, warnAboutRaw } from '../eating/describeMeal.js';
import { createRawCaution } from '../eating/rawCaution.js';
import { describeSeed } from '../farming/describeSeed.js';
import { describeFailure } from '../library/lessonGuide.js';
import { listNotebook } from '../library/notebook.js';
import { describeToday, listCrops } from './almanac.js';
import { listRecipes } from './bagPages.js';
import { describeDrop, describeMarks, dropFromBag, toggleMark } from './bagDropping.js';
import { BagPage } from './bagPage.js';
import { PAGE_TEXTS, describeTransfer } from './bagTexts.js';
import { isMaking, makeFrom } from './bagMaking.js';
import { describeChest, transferStack } from './bagTransfer.js';
import { listWorkshop } from './workshopPage.js';
import { checkPlan } from './workshopPlan.js';

export { BagPage };

export const GRID_COLUMNS = 6;

const CYCLE = Object.freeze([BagPage.ITEMS, BagPage.CRAFT, BagPage.BUILD, BagPage.ALMANAC]);
const CLOSED = null;

export const createBagSession = (options) => {
  const { store, regionId, readFloor, render, onBuild, onConsume = () => {}, rollLuck = Math.random } = options;
  let view = CLOSED;
  let chestId = null;
  const caution = createRawCaution();

  const describeMealAt = ({ slots, selected }) =>
    slots ? describeUse(store.state, selected) : null;

  const describe = (page) => {
    const { inventory } = store.state;
    switch (page) {
      case BagPage.CRAFT:
        return { options: listRecipes(store.state) };
      case BagPage.BUILD:
        return { options: listWorkshop(store.state, regionId) };
      case BagPage.ALMANAC:
        return {
          options: [...listCrops(store.state), ...listNotebook(store.state)],
          text: describeToday(store.state),
        };
      case BagPage.COOK:
        return describeKitchen(store.state);
      case BagPage.CHEST:
        return describeChest(store.state, chestId);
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
      marked: [],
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

  const plan = (action, selected) => {
    const check = checkPlan(store.state, regionId, action);
    if (!check.ok) return fail(check, selected);
    close();
    return onBuild(action);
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

  const mark = (index) => {
    if (!view?.slots?.[index]) return;
    const marked = toggleMark(view.marked, index);
    const text = marked.length > 0 ? describeMarks(marked) : PAGE_TEXTS[view.page];
    show(view.page, { selected: index, marked, text });
  };

  const drop = (index, { isAdding = false } = {}) => {
    if (!view?.slots?.[index]) return undefined;
    const result = dropFromBag(store.state, readFloor(), { marked: view.marked, index, isAdding });
    if (!result.ok) return fail(result, index);
    store.update(result.state);
    return show(view.page, { selected: index, text: describeDrop(result) });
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
    mark,
    drop,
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
