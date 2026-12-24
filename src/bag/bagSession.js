import { checkCosts, findBuilding, updateBuilding } from '../domain/construction.js';
import { craft } from '../domain/crafting.js';
import { FailureReason, failure } from '../domain/failureReason.js';
import { PROPERTY_ID } from '../domain/property.js';
import { moveStack, swapSlots } from '../domain/storage.js';
import { FAILURE_MESSAGES } from '../failureMessages.js';
import { ITEM_CATALOG } from '../itemCatalog.js';
import { BagAction, listRecipes, listStructures } from './bagPages.js';

export const BagPage = Object.freeze({
  ITEMS: 'items',
  CRAFT: 'craft',
  BUILD: 'build',
  CHEST: 'chest',
});

export const GRID_COLUMNS = 6;

const CYCLE = Object.freeze([BagPage.ITEMS, BagPage.CRAFT, BagPage.BUILD]);
const PAGE_TEXTS = Object.freeze({
  [BagPage.ITEMS]: 'Escolha um item e depois o lugar dele. A primeira parte é a barra rápida.',
  [BagPage.CRAFT]: 'O que vamos fazer com as mãos hoje?',
  [BagPage.BUILD]: 'Escolha uma construção e veja a prévia no terreno. O machado desmonta e devolve o material.',
  [BagPage.CHEST]: 'Escolha uma pilha para guardar no baú ou trazer para a mochila.',
});
const CLOSED = null;

export const createBagSession = ({ store, regionId, render, onBuild }) => {
  let view = CLOSED;
  let chestId = null;

  const storageOf = () => findBuilding(store.state.homestead, chestId)?.storage ?? [];

  const describe = (page) => {
    const { inventory } = store.state;
    switch (page) {
      case BagPage.CRAFT:
        return { options: listRecipes(store.state) };
      case BagPage.BUILD:
        return { options: listStructures(store.state, regionId) };
      case BagPage.CHEST:
        return { slots: inventory, storage: storageOf() };
      default:
        return { slots: inventory, storage: [] };
    }
  };

  const show = (page, changes = {}) => {
    view = {
      page,
      selected: 0,
      held: null,
      isError: false,
      text: PAGE_TEXTS[page],
      ...describe(page),
      ...changes,
    };
    render(view);
  };

  const close = () => {
    if (!view) return;
    view = CLOSED;
    render(view);
  };

  const fail = (reason, selected) =>
    show(view.page, { selected, text: FAILURE_MESSAGES[reason], isError: true });

  const make = ({ recipeId }, selected) => {
    const result = craft(store.state, recipeId);
    if (!result.ok) return fail(result.reason, selected);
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
    if (!check.ok) return fail(check.reason, selected);
    close();
    return onBuild({ kind: action.kind, buildingId: action.buildingId });
  };

  const chooseOption = (index) => {
    const action = view.options[index]?.action;
    if (!action) return undefined;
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

  const transfer = (index) => {
    const { inventory } = store.state;
    const isStoring = index < inventory.length;
    const [from, to] = isStoring ? [inventory, storageOf()] : [storageOf(), inventory];
    const position = isStoring ? index : index - inventory.length;
    if (!from[position]) return show(BagPage.CHEST, { selected: index });
    const result = moveStack(from, to, position);
    if (!result.ok) return fail(result.reason, index);
    const [bag, storage] = isStoring ? [result.from, result.to] : [result.to, result.from];
    store.update({ ...updateBuilding(store.state, chestId, { storage }), inventory: bag });
    return show(BagPage.CHEST, { selected: index });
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
