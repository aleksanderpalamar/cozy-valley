import { orderMeal, takeMeal } from '../domain/dining/orders.js';
import { priceOf } from '../domain/dining/menu.js';
import { isBeverage, tasteFood } from '../domain/foods.js';
import { ITEM_CATALOG } from '../itemCatalog.js';
import { DiningAction, DiningPage, createChoice } from './diningActions.js';
import { DISH_DESCRIPTIONS } from './dishDescriptions.js';
import { VALUE_NAMES, describeRefusal } from './dishText.js';
import { describePurse } from './menuView.js';

const readValues = ({ needs, stamina }) => ({ ...needs, stamina });

const describeRecovery = (state, itemId) => {
  const { state: fed } = tasteFood(state, itemId, { isServed: true });
  const [before, after] = [readValues(state), readValues(fed)];
  return Object.entries(VALUE_NAMES).map(([kind, label]) => ({
    kind,
    label,
    from: Math.round(before[kind]),
    to: Math.round(after[kind]),
  }));
};

const createPurchase = (state, itemId, { label, type, attempt }) => {
  const result = attempt(state, itemId);
  return createChoice(
    label,
    type,
    { itemId },
    {
      price: priceOf(state, itemId),
      isAvailable: result.ok,
      detail: result.ok
        ? `Sobram ${result.state.economy.balance} moedas`
        : describeRefusal(state, itemId, result.reason),
    },
  );
};

export const describeDish = (state, itemId, list) => ({
  page: DiningPage.DISH,
  title: ITEM_CATALOG[itemId].name,
  subtitle: describePurse(state),
  text: DISH_DESCRIPTIONS[itemId],
  dishId: itemId,
  recovery: describeRecovery(state, itemId),
  options: [
    createPurchase(state, itemId, {
      label: isBeverage(itemId) ? 'Beber aqui' : 'Comer aqui',
      type: DiningAction.EAT_HERE,
      attempt: orderMeal,
    }),
    createPurchase(state, itemId, {
      label: 'Levar para viagem',
      type: DiningAction.TAKE_AWAY,
      attempt: takeMeal,
    }),
    createChoice('Voltar sem pedir', DiningAction.OPEN_LIST, { page: list }),
  ],
});

export const describePacked = (state, { itemId, price, list }) => ({
  page: DiningPage.PACKED,
  title: 'Para viagem',
  subtitle: describePurse(state),
  text: `${ITEM_CATALOG[itemId].name}: tudo embrulhado e já na mochila (−${price} moedas). Bom caminho!`,
  dishId: itemId,
  options: [
    createChoice('Até logo', DiningAction.CLOSE),
    createChoice('Voltar ao cardápio', DiningAction.OPEN_LIST, { page: list }),
  ],
});
