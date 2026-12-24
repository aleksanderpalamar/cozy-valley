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
});

export const failure = (reason) => ({ ok: false, reason });
