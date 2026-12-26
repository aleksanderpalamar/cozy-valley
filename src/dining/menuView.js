import { Course } from '../domain/dining/dishes.js';
import { isCantinaOpen } from '../domain/dining/mealTimes.js';
import { dishOfTheDay, listMenu, priceOf } from '../domain/dining/menu.js';
import { checkPurchase } from '../domain/dining/orders.js';
import { greetGuest, isHostHere } from '../domain/dining/tableTalk.js';
import { FOODS } from '../domain/foods.js';
import { describeClosure } from '../domain/openingHours.js';
import { RegionId } from '../domain/regionIds.js';
import { ITEM_CATALOG } from '../itemCatalog.js';
import { DiningAction, DiningPage, createChoice } from './diningActions.js';
import { describeRefusal, describeValues, nameServing } from './dishText.js';

const SECTIONS = Object.freeze({
  [Course.MEAL]: 'Pratos',
  [Course.SNACK]: 'Lanches',
  [Course.DRINK]: 'Bebidas',
});
const ELSEWHEN = 'Em outra hora';

const TITLES = Object.freeze({
  [DiningPage.MENU]: 'Cardápio da cantina',
  [DiningPage.ORDER]: 'O que vai ser?',
});

export const describePurse = ({ economy }) => `Você tem ${economy.balance} moedas`;

const describeMoment = (state) =>
  isCantinaOpen(state.clock)
    ? `${nameServing(state.clock)} · ${describePurse(state)}`
    : describePurse(state);

const describeSpecial = (state) => {
  const itemId = dishOfTheDay(state.clock);
  return `Prato do dia: ${ITEM_CATALOG[itemId].name}, por ${priceOf(state, itemId)} moedas.`;
};

const listHomeOptions = (state, scene) => [
  ...(isCantinaOpen(state.clock)
    ? [createChoice('Fazer um pedido', DiningAction.OPEN_LIST, { page: DiningPage.ORDER })]
    : []),
  createChoice('Consultar o cardápio', DiningAction.OPEN_LIST, { page: DiningPage.MENU }),
  ...(isHostHere(scene) ? [createChoice('Conversar com a Dona Amora', DiningAction.TALK)] : []),
  createChoice('Voltar', DiningAction.CLOSE),
];

const describeWelcome = (state, scene) =>
  isCantinaOpen(state.clock)
    ? `${greetGuest(state, scene)}\n\n${describeSpecial(state)}`
    : `A cozinha está fechada. A cantina ${describeClosure(RegionId.CANTINA, state.clock)}.`;

export const describeHome = (state, scene) => ({
  page: DiningPage.HOME,
  title: 'Cantina da Dona Amora',
  subtitle: describeMoment(state),
  text: describeWelcome(state, scene),
  options: listHomeOptions(state, scene),
});

const labelDish = ({ itemId, isDishOfTheDay, isSeasonal }) => {
  const { name } = ITEM_CATALOG[itemId];
  if (isDishOfTheDay) return `${name} · prato do dia`;
  return isSeasonal ? `${name} · da estação` : name;
};

const describeEntry = (state, entry) => {
  const purchase = checkPurchase(state, entry.itemId);
  const values = describeValues(FOODS[entry.itemId]);
  const reason = purchase.ok ? null : describeRefusal(state, entry.itemId, purchase.reason);
  return createChoice(
    labelDish(entry),
    DiningAction.OPEN_DISH,
    { itemId: entry.itemId },
    {
      dishId: entry.itemId,
      price: entry.price,
      section: entry.isServed ? SECTIONS[entry.course] : ELSEWHEN,
      isAvailable: purchase.ok,
      detail: reason === null ? values : `${reason}\n${values}`,
    },
  );
};

const servedFirst = (first, second) => Number(second.isServed) - Number(first.isServed);

const listDishes = (state, page) => {
  const menu = listMenu(state);
  return page === DiningPage.ORDER
    ? menu.filter(({ isServed }) => isServed)
    : menu.toSorted(servedFirst);
};

export const describeList = (state, page) => ({
  page,
  title: TITLES[page],
  subtitle: describeMoment(state),
  text: describeSpecial(state),
  options: [
    ...listDishes(state, page).map((entry) => describeEntry(state, entry)),
    createChoice('Voltar', DiningAction.OPEN_HOME),
  ],
});
