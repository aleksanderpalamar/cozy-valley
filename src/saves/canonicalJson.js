const MAX_DEPTH = 16;

const isPlainObject = (value) => {
  const prototype = Object.getPrototypeOf(value);
  return prototype === null || Object.getPrototypeOf(prototype) === null;
};

const isLeaf = (value) => {
  switch (typeof value) {
    case 'number':
      return Number.isFinite(value);
    case 'string':
    case 'boolean':
    case 'undefined':
      return true;
    default:
      return value === null;
  }
};

export const isPlainTree = (value, depth = MAX_DEPTH) => {
  if (typeof value !== 'object' || value === null) return isLeaf(value);
  if (depth === 0) return false;
  if (!Array.isArray(value) && !isPlainObject(value)) return false;
  return Object.values(value).every((child) => isPlainTree(child, depth - 1));
};

const describeEntries = (value) =>
  Object.keys(value)
    .filter((key) => value[key] !== undefined)
    .sort()
    .map((key) => `${JSON.stringify(key)}:${canonicalize(value[key])}`);

export const canonicalize = (value) => {
  if (Array.isArray(value)) return `[${value.map((child) => canonicalize(child ?? null)).join()}]`;
  if (typeof value === 'object' && value !== null) return `{${describeEntries(value).join()}}`;
  return JSON.stringify(value);
};
