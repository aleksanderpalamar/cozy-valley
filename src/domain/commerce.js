import { FailureReason, failure } from './failureReason.js';
import { removeItem } from './inventory.js';
import { ItemId } from './items.js';
import { pickUp } from './load.js';
import { isAlreadyOwned } from './tools.js';

const STARTING_BALANCE = 30;

export const createEconomy = () => ({
  balance: STARTING_BALANCE,
  buyPrices: {
    [ItemId.RADISH_SEEDS]: 6,
    [ItemId.TURNIP_SEEDS]: 10,
    [ItemId.PUMPKIN_SEEDS]: 25,
    [ItemId.FISHING_ROD]: 70,
    [ItemId.AXE]: 90,
    [ItemId.PICKAXE]: 110,
    [ItemId.PLANK]: 6,
    [ItemId.BRICK]: 8,
    [ItemId.ROPE]: 8,
    [ItemId.NAILS]: 9,
    [ItemId.FEED]: 4,
    [ItemId.BREAD]: 16,
    [ItemId.CANTEEN]: 45,
  },
  sellPrices: {
    [ItemId.RADISH]: 12,
    [ItemId.TURNIP]: 20,
    [ItemId.PUMPKIN]: 55,
    [ItemId.SHELL]: 4,
    [ItemId.SEA_LAVENDER]: 6,
    [ItemId.GLOW_CAP]: 8,
    [ItemId.DEW_CRYSTAL]: 15,
    [ItemId.STICK]: 1,
    [ItemId.FIBER]: 1,
    [ItemId.STONE]: 2,
    [ItemId.WOOD]: 3,
    [ItemId.COPPER_ORE]: 9,
    [ItemId.EGG]: 14,
    [ItemId.DEW_MINNOW]: 7,
    [ItemId.TIDE_SARDINE]: 8,
    [ItemId.STRIPED_DASHER]: 10,
    [ItemId.WHISKER_FISH]: 16,
    [ItemId.MOSS_TROUT]: 22,
    [ItemId.SHELL_FISH]: 26,
    [ItemId.ECHO_FISH]: 34,
    [ItemId.LANTERN_CARP]: 45,
    [ItemId.MOON_RAY]: 60,
  },
});

export const earnCoins = (economy, coins) => ({
  ...economy,
  balance: Math.min(Number.MAX_SAFE_INTEGER, economy.balance + coins),
});

const settle = (state, inventory, price, coins) => ({
  ok: true,
  price,
  state: { ...state, inventory, economy: earnCoins(state.economy, coins) },
});

export const buyItem = (state, itemId) => {
  const { buyPrices } = state.economy;
  if (!Object.hasOwn(buyPrices, itemId)) return failure(FailureReason.NOT_FOR_SALE);
  const price = buyPrices[itemId];
  if (isAlreadyOwned(state.inventory, itemId)) return failure(FailureReason.ALREADY_OWNED);
  if (state.economy.balance < price) return failure(FailureReason.NOT_ENOUGH_COINS);

  const addition = pickUp(state, [{ itemId, quantity: 1 }]);
  return addition.ok ? settle(state, addition.inventory, price, -price) : addition;
};

export const sellItem = (state, itemId) => {
  const { sellPrices } = state.economy;
  if (!Object.hasOwn(sellPrices, itemId)) return failure(FailureReason.NOT_BOUGHT_HERE);

  const price = sellPrices[itemId];
  const removal = removeItem(state.inventory, itemId, 1);
  return removal.ok ? settle(state, removal.inventory, price, price) : removal;
};
