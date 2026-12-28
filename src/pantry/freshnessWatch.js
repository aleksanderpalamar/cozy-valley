import { countItem } from '../domain/inventory.js';
import { ItemId } from '../domain/items.js';
import { isSpoilingSoon } from '../domain/shelfLife.js';

export const PantryState = Object.freeze({ FRESH: 'fresh', SOON: 'soon' });

export const PANTRY_NOTICES = Object.freeze({
  [PantryState.SOON]:
    'Tem comida perto de estragar na mochila. Coma, cozinhe ou guarde em um baú.',
});

const SPOILED_NOTICE = 'Uma comida estragou na mochila. No baú, os alimentos se conservam.';

const spoiledSeen = new WeakMap();

export const readPantry = ({ inventory }) =>
  inventory.some(isSpoilingSoon) ? PantryState.SOON : PantryState.FRESH;

export const createSpoilWatch = (store) => {
  let isWaiting = false;
  return {
    look() {
      const spoiled = countItem(store.state.inventory, ItemId.SPOILED_FOOD);
      if (spoiled > (spoiledSeen.get(store) ?? 0)) isWaiting = true;
      spoiledSeen.set(store, spoiled);
    },
    isWaiting: () => isWaiting,
    take() {
      isWaiting = false;
      return SPOILED_NOTICE;
    },
  };
};
