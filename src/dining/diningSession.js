import { orderMeal, takeMeal } from '../domain/dining/orders.js';
import { DiningAction, DiningPage } from './diningActions.js';
import { describeDish, describePacked } from './dishView.js';
import { describeRefusal } from './dishText.js';
import { describeHome, describeList } from './menuView.js';

const CLOSED = null;

export const createDiningSession = (context) => {
  const { store, render, resolveScene, onServed, onTalk, resizeText = () => {} } = context;
  let view = CLOSED;
  let list = DiningPage.MENU;

  const show = (next) => {
    view = next === CLOSED ? CLOSED : { selected: 0, isError: false, ...next };
    render(view);
  };

  const showList = (page) => {
    list = page;
    show(describeList(store.state, page));
  };

  const open = (page = DiningPage.HOME) => {
    if (page === DiningPage.HOME) show(describeHome(store.state, resolveScene()));
    else showList(page);
  };

  const refuse = ({ reason }, selected) =>
    show({
      ...view,
      selected,
      isError: true,
      text: describeRefusal(store.state, view.dishId, reason),
    });

  const eatHere = (itemId, selected) => {
    const result = orderMeal(store.state, itemId);
    if (!result.ok) return refuse(result, selected);
    store.update(result.state);
    show(CLOSED);
    return onServed();
  };

  const takeAway = (itemId, selected) => {
    const result = takeMeal(store.state, itemId);
    if (!result.ok) return refuse(result, selected);
    store.update(result.state);
    return show(describePacked(store.state, { ...result, list }));
  };

  const talk = () => {
    show(CLOSED);
    onTalk();
  };

  const perform = ({ type, page, itemId }, selected) => {
    switch (type) {
      case DiningAction.OPEN_HOME:
        return open();
      case DiningAction.OPEN_LIST:
        return showList(page);
      case DiningAction.OPEN_DISH:
        return show(describeDish(store.state, itemId, list));
      case DiningAction.EAT_HERE:
        return eatHere(itemId, selected);
      case DiningAction.TAKE_AWAY:
        return takeAway(itemId, selected);
      case DiningAction.TALK:
        return talk();
      default:
        return show(CLOSED);
    }
  };

  const choose = (index) => {
    const option = view?.options[index];
    if (option !== undefined) perform(option.action, index);
  };

  return {
    isOpen: () => view !== CLOSED,
    open,
    close() {
      if (view !== CLOSED) show(CLOSED);
    },
    choose,
    confirm: () => choose(view?.selected),
    navigate(step) {
      if (view === CLOSED) return;
      const { length } = view.options;
      show({ ...view, selected: (view.selected + step + length) % length });
    },
    nextPage: resizeText,
  };
};
