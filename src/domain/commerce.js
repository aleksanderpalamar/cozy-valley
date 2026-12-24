import { FailureReason, failure } from './failureReason.js';
import { addItem, removeItem } from './inventory.js';
import { ItemId } from './items.js';

const STARTING_BALANCE = 30;

export const createEconomy = () => ({
  balance: STARTING_BALANCE,
  buyPrices: {
    [ItemId.RADISH_SEEDS]: 6,
    [ItemId.TURNIP_SEEDS]: 10,
    [ItemId.PUMPKIN_SEEDS]: 25,
  },
  sellPrices: {
    [ItemId.RADISH]: 12,
    [ItemId.TURNIP]: 20,
    [ItemId.PUMPKIN]: 55,
    [ItemId.SHELL]: 4,
    [ItemId.SEA_LAVENDER]: 6,
    [ItemId.GLOW_CAP]: 8,
    [ItemId.DEW_CRYSTAL]: 15,
  },
});

export const earnCoins = (economy, coins) => ({ ...economy, balance: economy.balance + coins });

const settle = (state, inventory, price, coins) => ({
  ok: true,
  price,
  state: { ...state, inventory, economy: earnCoins(state.economy, coins) },
});

export const buyItem = (state, itemId) => {
  const price = state.economy.buyPrices[itemId];
  if (price === undefined) return failure(FailureReason.NOT_FOR_SALE);
  if (state.economy.balance < price) return failure(FailureReason.NOT_ENOUGH_COINS);

  const addition = addItem(state.inventory, itemId, 1);
  return addition.ok ? settle(state, addition.inventory, price, -price) : addition;
};

export const sellItem = (state, itemId) => {
  const price = state.economy.sellPrices[itemId];
  if (price === undefined) return failure(FailureReason.NOT_BOUGHT_HERE);

  const removal = removeItem(state.inventory, itemId, 1);
  return removal.ok ? settle(state, removal.inventory, price, price) : removal;
};
