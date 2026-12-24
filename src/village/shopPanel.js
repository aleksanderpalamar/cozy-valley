import { ConversationAction, createOption } from '../domain/conversation.js';
import { countItem } from '../domain/inventory.js';
import { ITEM_CATALOG } from '../itemCatalog.js';

export const ShopSection = Object.freeze({
  BUY: 'Comprar',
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

export const createShopOptions = ({ economy, inventory }) => [
  ...listProducts(economy.buyPrices, (itemId, price) =>
    createProductOption(itemId, price, ConversationAction.BUY, {
      section: ShopSection.BUY,
      isAvailable: economy.balance >= price,
    }),
  ),
  ...listProducts(economy.sellPrices, (itemId, price) => {
    const owned = countItem(inventory, itemId);
    return createProductOption(itemId, price, ConversationAction.SELL, {
      section: ShopSection.SELL,
      isAvailable: owned > 0,
      owned,
    });
  }),
  createOption('Sair da loja', ConversationAction.CLOSE),
];
