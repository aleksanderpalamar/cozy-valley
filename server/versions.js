const VERSION = /^(0|[1-9]\d*)\.(0|[1-9]\d*)\.(0|[1-9]\d*)$/;

export const readVersion = (text) => {
  const version = typeof text === 'string' ? text.trim() : '';
  return VERSION.test(version) ? version : null;
};

export const isNewer = (version, other) => {
  if (other === null) return true;
  const [first, second] = [version, other].map((text) => text.split('.').map(Number));
  const index = first.findIndex((number, position) => number !== second[position]);
  return index >= 0 && first[index] > second[index];
};
