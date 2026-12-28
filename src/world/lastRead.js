export const createLastRead = (read) => {
  let source;
  let value;
  return (next) => {
    if (next !== source) {
      source = next;
      value = read(next);
    }
    return value;
  };
};
