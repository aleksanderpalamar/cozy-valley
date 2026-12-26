export const DiningPage = Object.freeze({
  HOME: 'home',
  MENU: 'menu',
  ORDER: 'order',
  DISH: 'dish',
  PACKED: 'packed',
});

export const DiningAction = Object.freeze({
  OPEN_HOME: 'open-home',
  OPEN_LIST: 'open-list',
  OPEN_DISH: 'open-dish',
  EAT_HERE: 'eat-here',
  TAKE_AWAY: 'take-away',
  TALK: 'talk',
  CLOSE: 'close',
});

export const createChoice = (label, type, details = {}, looks = {}) => ({
  label,
  action: Object.freeze({ type, ...details }),
  ...looks,
});
