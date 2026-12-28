import { CROPS } from '../crops.js';
import { FailureReason, failure } from '../failureReason.js';
import { FOODS, isBeverage } from '../foods.js';
import { addItem, countItem, removeItem } from '../inventory.js';
import { nourish } from '../nourishment.js';
import { hasJoined, recordActivity } from './editions.js';
import { openFestival } from './festivalClock.js';
import { ActivityId, Involvement } from './festivalIds.js';
import { FESTIVALS } from './festivals.js';

export const SWAP_SIZE = 3;
export const HELPER_SEEDS = 2;

const FEAST = Object.freeze({ satiety: 32, hydration: 14, stamina: 14 });

const SEEDS = Object.freeze(Object.values(CROPS).map(({ seed }) => seed));
const DISHES = Object.freeze(Object.keys(FOODS).filter((itemId) => !isBeverage(itemId)));

const listCarried = ({ inventory }, itemIds, quantity) =>
  itemIds.filter((itemId) => countItem(inventory, itemId) >= quantity);

export const listSwappableSeeds = (state) => listCarried(state, SEEDS, SWAP_SIZE);

export const listOfferedSeeds = (givenId = null) => SEEDS.filter((seed) => seed !== givenId);

export const listPlantableSeeds = (state) => listCarried(state, SEEDS, 1);

export const listShareable = (state) => listCarried(state, DISHES, 1);

const checkOpen = (state, activityId) => {
  const current = openFestival(state);
  const isOffered =
    current !== null && FESTIVALS[current.festivalId].activities.includes(activityId);
  if (!isOffered) return failure(FailureReason.NOTHING_READY);
  return hasJoined(state, activityId) ? failure(FailureReason.ALREADY_GATHERED) : { ok: true };
};

const feed = (state, activityId) =>
  activityId === ActivityId.SHARED_TABLE ? nourish(state, FEAST) : { state, gains: null };

const settle = (state, activityId, inventory) => ({
  ok: true,
  ...feed(recordActivity({ ...state, inventory }, activityId, Involvement.JOINED), activityId),
});

const giveOne = (state, activityId, itemIds, itemId) => {
  const check = checkOpen(state, activityId);
  if (!check.ok) return check;
  if (!itemIds.includes(itemId)) return failure(FailureReason.NOT_USABLE);
  const removal = removeItem(state.inventory, itemId, 1);
  return removal.ok ? settle(state, activityId, removal.inventory) : removal;
};

export const swapSeeds = (state, givenId, wantedId) => {
  const check = checkOpen(state, ActivityId.SEED_SWAP);
  if (!check.ok) return check;
  if (!SEEDS.includes(givenId) || !listOfferedSeeds(givenId).includes(wantedId)) {
    return failure(FailureReason.NOT_USABLE);
  }
  const removal = removeItem(state.inventory, givenId, SWAP_SIZE);
  if (!removal.ok) return removal;
  const packed = addItem(removal.inventory, wantedId, SWAP_SIZE);
  return packed.ok ? settle(state, ActivityId.SEED_SWAP, packed.inventory) : packed;
};

export const helpWithSeeds = (state, wantedId) => {
  const check = checkOpen(state, ActivityId.SEED_SWAP);
  if (!check.ok) return check;
  if (!SEEDS.includes(wantedId)) return failure(FailureReason.NOT_USABLE);
  const packed = addItem(state.inventory, wantedId, HELPER_SEEDS);
  return packed.ok ? settle(state, ActivityId.SEED_SWAP, packed.inventory) : packed;
};

export const plantInBed = (state, seedId) => giveOne(state, ActivityId.COMMUNITY_BED, SEEDS, seedId);

export const shareFood = (state, itemId) => giveOne(state, ActivityId.SHARED_TABLE, DISHES, itemId);

export const lendAHand = (state, activityId) => {
  const check = checkOpen(state, activityId);
  return check.ok ? settle(state, activityId, state.inventory) : check;
};
