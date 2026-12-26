import { isOffered, sellPriceOf } from '../domain/commerce.js';
import { ConversationAction, createOption } from '../domain/conversation.js';
import { findHome } from '../domain/husbandry.js';
import { countItem } from '../domain/inventory.js';
import { SPECIES } from '../domain/livestock.js';
import { pickUp } from '../domain/load.js';
import { isAlreadyOwned } from '../domain/tools.js';
import { describeSeed } from '../farming/describeSeed.js';
import { describeToolLesson } from '../library/lessonGuide.js';
import { ITEM_CATALOG, SPECIES_ICONS } from '../itemCatalog.js';

export const ShopSection = Object.freeze({
  BUY: 'Comprar',
  ANIMALS: 'Animais',
  SELL: 'Vender',
});

const createProductOption = (itemId, price, type, extras) => ({
  ...createOption(ITEM_CATALOG[itemId].name, type, { itemId }),
  itemId,
  price,
  ...extras,
});

const listProducts = (prices, createProduct) =>
  Object.entries(prices).map(([itemId, price]) => createProduct(itemId, price));

const listAnimals = ({ economy, homestead }) =>
  Object.entries(SPECIES).map(([speciesId, { title, price }]) => ({
    ...createOption(title, ConversationAction.ADOPT, { speciesId }),
    icon: SPECIES_ICONS[speciesId],
    price,
    section: ShopSection.ANIMALS,
    isAvailable: economy.balance >= price && findHome(homestead, speciesId) !== null,
  }));

const listOwned = (prices, inventory, keptItemId) =>
  Object.fromEntries(
    Object.entries(prices).filter(
      ([itemId]) => itemId === keptItemId || countItem(inventory, itemId) > 0,
    ),
  );

const listOffered = (state) =>
  Object.fromEntries(
    Object.entries(state.economy.buyPrices).filter(([itemId]) => isOffered(state, itemId)),
  );

const canBuy = (state, itemId, price) =>
  state.economy.balance >= price &&
  !isAlreadyOwned(state.inventory, itemId) &&
  pickUp(state, [{ itemId, quantity: 1 }]).ok;

export const createShopOptions = (state, keptItemId = null) => [
  ...listProducts(listOffered(state), (itemId, price) =>
    createProductOption(itemId, price, ConversationAction.BUY, {
      section: ShopSection.BUY,
      isAvailable: canBuy(state, itemId, price),
      detail: describeSeed(state, itemId) ?? describeToolLesson(state, itemId),
    }),
  ),
  ...listAnimals(state),
  ...listProducts(listOwned(state.economy.sellPrices, state.inventory, keptItemId), (itemId) => {
    const owned = countItem(state.inventory, itemId);
    return createProductOption(itemId, sellPriceOf(state, itemId), ConversationAction.SELL, {
      section: ShopSection.SELL,
      isAvailable: owned > 0,
      owned,
    });
  }),
  createOption('Sair da loja', ConversationAction.CLOSE),
];
