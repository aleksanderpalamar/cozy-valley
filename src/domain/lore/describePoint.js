export const at = (regionId, prop, column, row, width = 1) => ({ regionId, prop, column, row, width });

const describe = (label, position, pages, details) =>
  Object.freeze({
    label,
    ...position,
    pages,
    facts: [],
    gives: null,
    lingering: null,
    leaves: null,
    isNotebook: false,
    isForecast: false,
    isBell: false,
    ...details,
  });

export const point = (label, position, pages, { facts = [], gives = null, isBell = false, leaves = null } = {}) =>
  describe(label, position, pages, { facts, gives, isBell, leaves });

export const restingPlace = (label, position, pages, lingering) =>
  describe(label, position, pages, { lingering: Object.freeze(lingering) });
