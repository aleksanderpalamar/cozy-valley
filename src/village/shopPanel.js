import { ConversationAction, createOption } from '../domain/conversation.js';
import { findHome } from '../domain/husbandry.js';
import { countItem } from '../domain/inventory.js';
import { SPECIES } from '../domain/livestock.js';
import { isAlreadyOwned } from '../domain/tools.js';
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

export const createShopOptions = ({ economy, inventory, homestead }, keptItemId = null) => [
  ...listProducts(economy.buyPrices, (itemId, price) =>
    createProductOption(itemId, price, ConversationAction.BUY, {
      section: ShopSection.BUY,
      isAvailable: economy.balance >= price && !isAlreadyOwned(inventory, itemId),
    }),
  ),
  ...listAnimals({ economy, homestead }),
  ...listProducts(listOwned(economy.sellPrices, inventory, keptItemId), (itemId, price) => {
    const owned = countItem(inventory, itemId);
    return createProductOption(itemId, price, ConversationAction.SELL, {
      section: ShopSection.SELL,
      isAvailable: owned > 0,
      owned,
    });
  }),
  createOption('Sair da loja', ConversationAction.CLOSE),
];
