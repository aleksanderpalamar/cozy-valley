const FOLLOWED = Object.freeze(['homestead', 'home', 'land', 'plots', 'wilds', 'inventory']);

export const createCheckOnce = ({ store, player, check }) => {
  let last = null;

  const isKnown = (key) =>
    last?.key === key && FOLLOWED.every((field) => last.state[field] === store.state[field]);

  return (item) => {
    const key = JSON.stringify([item, player.tiles]);
    if (!isKnown(key)) last = { key, state: store.state, result: check(item) };
    return last.result;
  };
};
