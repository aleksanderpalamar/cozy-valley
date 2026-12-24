export const FailureReason = Object.freeze({
  INVENTORY_FULL: 'inventory-full',
  NOT_ENOUGH_ITEMS: 'not-enough-items',
  INVALID_QUANTITY: 'invalid-quantity',
  NOT_FARMLAND: 'not-farmland',
  NOT_TILLED: 'not-tilled',
  ALREADY_TILLED: 'already-tilled',
  ALREADY_WET: 'already-wet',
  STILL_GROWING: 'still-growing',
  NOT_USABLE: 'not-usable',
  NOTHING_SELECTED: 'nothing-selected',
  NOT_ENOUGH_COINS: 'not-enough-coins',
  NOT_FOR_SALE: 'not-for-sale',
  NOT_BOUGHT_HERE: 'not-bought-here',
  QUEST_NOT_AVAILABLE: 'quest-not-available',
  QUEST_NOT_ACTIVE: 'quest-not-active',
  ALREADY_GATHERED: 'already-gathered',
});

export const failure = (reason) => ({ ok: false, reason });
