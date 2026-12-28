import { FULL_PACE, findCropOf } from './crops.js';
import { issueTools } from './durability.js';
import { FailureReason, failure } from './failureReason.js';
import { removeItem } from './inventory.js';
import { ItemId } from './items.js';
import { pickUp } from './load.js';
import { SCARCITY_BONUS, SEED_SEASONS } from './seasonalGoods.js';
import { seasonOf } from './time/calendar.js';
import { isAlreadyOwned } from './tools.js';

const STARTING_BALANCE = 30;

export const createEconomy = () => ({
  balance: STARTING_BALANCE,
  buyPrices: {
    [ItemId.RADISH_SEEDS]: 6,
    [ItemId.TURNIP_SEEDS]: 10,
    [ItemId.PUMPKIN_SEEDS]: 25,
    [ItemId.HAMMER]: 45,
    [ItemId.HOE]: 50,
    [ItemId.WATERING_CAN]: 60,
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
    [ItemId.STRAWBERRY_SEEDS]: 14,
    [ItemId.TOMATO_SEEDS]: 16,
    [ItemId.KALE_SEEDS]: 12,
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
    [ItemId.STRAWBERRY]: 26,
    [ItemId.TOMATO]: 30,
    [ItemId.KALE]: 24,
    [ItemId.HONEY_BLOSSOM]: 5,
    [ItemId.WILD_BERRY]: 6,
    [ItemId.GOLDEN_CAP]: 9,
    [ItemId.PINE_NUT]: 7,
    [ItemId.JAM]: 72,
    [ItemId.WINTER_BROTH]: 72,
    [ItemId.FROST_FISH]: 19,
    [ItemId.DRIZZLE_FISH]: 13,
    [ItemId.IRON_ORE]: 13,
    [ItemId.QUARTZ]: 10,
    [ItemId.ROSE_QUARTZ]: 24,
    [ItemId.AMETHYST]: 30,
    [ItemId.TOURMALINE]: 46,
    [ItemId.SILVER_ORE]: 42,
    [ItemId.GOLD_ORE]: 60,
    [ItemId.IMPERIAL_TOPAZ]: 68,
    [ItemId.AMETHYST_PENDANT]: 46,
    [ItemId.TOURMALINE_BROOCH]: 98,
    [ItemId.GOLD_FILIGREE]: 114,
  },
});

export const earnCoins = (economy, coins) => ({
  ...economy,
  balance: Math.min(Number.MAX_SAFE_INTEGER, economy.balance + coins),
});

const settle = (state, inventory, price, coins) => ({
  ok: true,
  price,
  state: {
    ...state,
    ...issueTools(inventory, state.lastToolId),
    economy: earnCoins(state.economy, coins),
  },
});

export const isOffered = (state, itemId) => {
  const seasons = SEED_SEASONS[itemId];
  return seasons === undefined || seasons.includes(seasonOf(state));
};

export const sellPriceOf = (state, itemId) => {
  const price = state.economy.sellPrices[itemId];
  const crop = findCropOf(itemId);
  if (crop === null || crop.paces[seasonOf(state)] === FULL_PACE) return price;
  return Math.round(price * SCARCITY_BONUS);
};

export const buyItem = (state, itemId) => {
  const { buyPrices } = state.economy;
  if (!Object.hasOwn(buyPrices, itemId)) return failure(FailureReason.NOT_FOR_SALE);
  if (!isOffered(state, itemId)) return failure(FailureReason.OUT_OF_SEASON);
  const price = buyPrices[itemId];
  if (isAlreadyOwned(state.inventory, itemId)) return failure(FailureReason.ALREADY_OWNED);
  if (state.economy.balance < price) return failure(FailureReason.NOT_ENOUGH_COINS);

  const addition = pickUp(state, [{ itemId, quantity: 1 }]);
  return addition.ok ? settle(state, addition.inventory, price, -price) : addition;
};

export const sellItem = (state, itemId) => {
  const { sellPrices } = state.economy;
  if (!Object.hasOwn(sellPrices, itemId)) return failure(FailureReason.NOT_BOUGHT_HERE);

  const price = sellPriceOf(state, itemId);
  const removal = removeItem(state.inventory, itemId, 1);
  return removal.ok ? settle(state, removal.inventory, price, price) : removal;
};
