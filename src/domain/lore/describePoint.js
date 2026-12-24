export const at = (regionId, prop, column, row, width = 1) => ({ regionId, prop, column, row, width });

export const point = (label, position, pages, { facts = [], gives = null } = {}) =>
  Object.freeze({ label, ...position, pages, facts, gives, isNotebook: false });
