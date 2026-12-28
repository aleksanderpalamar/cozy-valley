import { buyItem, sellItem } from '../domain/commerce.js';
import { ConversationAction, createOption } from '../domain/conversationOptions.js';
import { FailureReason } from '../domain/failureReason.js';
import { adoptAnimal } from '../domain/husbandry.js';
import { SPECIES } from '../domain/livestock.js';
import { FAILURE_MESSAGES, describeShortage } from '../failureMessages.js';
import { ITEM_CATALOG } from '../itemCatalog.js';
import { createShopOptions } from './shopPanel.js';

const SHOP_GREETING = 'Fique à vontade! Tudo fresquinho, menos eu.';
const SECOND_THOUGHTS = 'Sem problema! Pode olhar com calma.';
const PURCHASES = Object.freeze({
  [ConversationAction.BUY]: Object.freeze({
    attempt: (state, { itemId }) => buyItem(state, itemId),
    nameOf: ({ itemId }) => ITEM_CATALOG[itemId].name,
    describe: ({ price }, name) => `Comprado: ${name} (−${price} moedas).`,
  }),
  [ConversationAction.ADOPT]: Object.freeze({
    attempt: (state, { speciesId }) => adoptAnimal(state, speciesId),
    nameOf: ({ speciesId }) => SPECIES[speciesId].title,
    describe: ({ animal, price }) =>
      `${animal.name} já está a caminho do galinheiro! (−${price} moedas)`,
  }),
});

const priceOf = ({ economy }, { itemId, speciesId }) =>
  speciesId === undefined ? economy.buyPrices[itemId] : SPECIES[speciesId].price;

const describeRefusal = (state, offer, reason) =>
  reason === FailureReason.NOT_ENOUGH_COINS
    ? `${FAILURE_MESSAGES[reason]} ${describeShortage(priceOf(state, offer) - state.economy.balance)}`
    : FAILURE_MESSAGES[reason];

const findSelected = (options, action) => {
  const isSame = (option) =>
    option.action.type === action?.type &&
    option.action.itemId === action.itemId &&
    option.action.speciesId === action.speciesId;
  return Math.max(0, options.findIndex(isSame));
};

export const createShopConversation = ({ store, showNode }) => {
  const show = (text, { action = null, isError = false } = {}) => {
    const options = createShopOptions(store.state, action?.itemId);
    showNode({ text, options }, { selected: findSelected(options, action), isError });
  };

  const settle = (result, action, describe) => {
    if (!result.ok) {
      show(describeRefusal(store.state, action, result.reason), { action, isError: true });
      return;
    }
    store.update(result.state);
    show(describe(result), { action });
  };

  const askToConfirm = (offer) => {
    const { attempt, nameOf } = PURCHASES[offer.type];
    const result = attempt(store.state, offer);
    if (!result.ok) return settle(result, offer);
    const { price } = result;
    return showNode({
      text: `${nameOf(offer)} custa ${price} moedas, e você tem ${store.state.economy.balance}.\nConfirma a compra?`,
      options: [
        { ...createOption('Comprar', ConversationAction.CONFIRM_PURCHASE, { offer }), price },
        createOption('Cancelar', ConversationAction.CANCEL_PURCHASE, { offer }),
      ],
    });
  };

  const purchase = (offer) => {
    const { attempt, nameOf, describe } = PURCHASES[offer.type];
    settle(attempt(store.state, offer), offer, (result) => describe(result, nameOf(offer)));
  };

  const sell = (action) =>
    settle(
      sellItem(store.state, action.itemId),
      action,
      ({ price }) => `Vendido: ${ITEM_CATALOG[action.itemId].name} (+${price} moedas).`,
    );

  return {
    open: () => show(SHOP_GREETING),
    perform(action) {
      switch (action.type) {
        case ConversationAction.CONFIRM_PURCHASE:
          return purchase(action.offer);
        case ConversationAction.CANCEL_PURCHASE:
          return show(SECOND_THOUGHTS, { action: action.offer });
        case ConversationAction.SELL:
          return sell(action);
        default:
          return askToConfirm(action);
      }
    },
  };
};
