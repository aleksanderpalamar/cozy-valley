import { findChest } from '../domain/chests.js';
import { checkCosts } from '../domain/construction.js';
import { consumeAt, describeUse } from '../domain/consume.js';
import { craft } from '../domain/crafting.js';
import { FailureReason, failure } from '../domain/failureReason.js';
import { capacityOf, describeLoad } from '../domain/load.js';
import { PROPERTY_ID } from '../domain/property.js';
import { swapSlots } from '../domain/storage.js';
import { describeMeal } from '../eating/describeMeal.js';
import { describeSeed } from '../farming/describeSeed.js';
import { describeFailure } from '../library/lessonGuide.js';
import { listNotebook } from '../library/notebook.js';
import { ITEM_CATALOG } from '../itemCatalog.js';
import { describeToday, listCrops } from './almanac.js';
import { BagAction, listRecipes, listStructures } from './bagPages.js';
import { TransferStep, transferStack } from './bagTransfer.js';

export const BagPage = Object.freeze({
  ITEMS: 'items',
  CRAFT: 'craft',
  BUILD: 'build',
  ALMANAC: 'almanac',
  CHEST: 'chest',
});

export const GRID_COLUMNS = 6;

const CYCLE = Object.freeze([BagPage.ITEMS, BagPage.CRAFT, BagPage.BUILD, BagPage.ALMANAC]);
const PAGE_TEXTS = Object.freeze({
  [BagPage.ITEMS]: 'Escolha um item e depois o lugar dele. A primeira parte é a barra rápida.',
  [BagPage.CRAFT]: 'O que vamos fabricar hoje?',
  [BagPage.BUILD]:
    'Com um martelo na mochila, escolha uma construção e veja a prévia no terreno. O machado desmonta e devolve o material.',
  [BagPage.CHEST]: 'Escolha uma pilha para guardar no baú ou trazer para a mochila.',
});
const CLOSED = null;

export const createBagSession = ({ store, regionId, render, onBuild, onConsume = () => {} }) => {
  let view = CLOSED;
  let chestId = null;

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

  const make = ({ recipeId }, selected) => {
    const result = craft(store.state, recipeId);
    if (!result.ok) return fail(result, selected);
    store.update(result.state);
    const { itemId, quantity } = result.product;
    return show(BagPage.CRAFT, {
      selected,
      text: `Feito! +${quantity} ${ITEM_CATALOG[itemId].name}.`,
    });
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
    return action.type === BagAction.CRAFT ? make(action, index) : plan(action, index);
  };

  const arrange = (index) => {
    if (view.held === null) {
      show(view.page, { selected: index, held: view.slots[index] ? index : null });
      return;
    }
    store.update({ inventory: swapSlots(store.state.inventory, view.held, index) });
    show(view.page, { selected: index });
  };

  const describeTransfer = ({ step, itemId, moved, left }) => {
    if (step === TransferStep.NONE || left === 0) return PAGE_TEXTS[BagPage.CHEST];
    const { name } = ITEM_CATALOG[itemId];
    return step === TransferStep.STORE
      ? `Você guardou ${moved} de ${name}. O resto não coube no baú.`
      : `Você pegou ${moved} de ${name}. O resto ficou no baú, à sua espera.`;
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
    const result = consumeAt(store.state, selected);
    if (!result.ok) return fail(result, selected);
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
