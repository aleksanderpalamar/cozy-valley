import { FailureReason, failure } from './failureReason.js';
import { removeAt } from './inventory.js';
import { ItemId } from './items.js';
import { capacityOf } from './load.js';
import { settleSource } from './sea/air.js';
import { ageFood } from './shelfLife.js';
import { moveStack } from './storage.js';
import { toGameTime } from './time/clock.js';

const REAL_MINUTE_MS = 60_000;

export const DROP_LASTS = toGameTime(3 * REAL_MINUTE_MS);

export const DROP_FADES = toGameTime(10_000);

const ONE_OF_A_KIND = Object.freeze([ItemId.BELL_TONGUE]);

export const createDrops = () => [];

const isHeld = (inventory, { index, quantity }) => (inventory[index]?.quantity ?? 0) >= quantity;

const isUnique = (inventory, { index }) => ONE_OF_A_KIND.includes(inventory[index].itemId);

const lastNumberOf = (drops) =>
  drops.reduce((highest, { dropId }) => Math.max(highest, Number(dropId.slice(1))), 0);

const placeOf = ({ regionId, buildingId = null }) => ({ regionId, buildingId });

const breatheAgain = (state) => {
  const sea = settleSource(state);
  return sea === state.sea ? state : { ...state, sea };
};

const createDrop = (state, { index, quantity }, { x, y }, number) => ({
  dropId: `d${number}`,
  ...placeOf(state.location),
  x,
  y,
  remainingMs: DROP_LASTS,
  slot: { ...state.inventory[index], quantity },
});

export const dropSlots = (state, picks, places) => {
  const held = picks.filter((pick) => isHeld(state.inventory, pick));
  if (held.length === 0) return failure(FailureReason.NOT_ENOUGH_ITEMS);
  const loose = held.filter((pick) => !isUnique(state.inventory, pick));
  if (loose.length === 0) return failure(FailureReason.ONE_OF_A_KIND);

  const last = lastNumberOf(state.drops);
  const fallen = loose.map((pick, order) => createDrop(state, pick, places[order], last + order + 1));
  const inventory = loose.reduce(
    (slots, { index, quantity }) => removeAt(slots, index, quantity).inventory,
    state.inventory,
  );
  return {
    ok: true,
    dropped: fallen.map(({ slot }) => ({ itemId: slot.itemId, quantity: slot.quantity })),
    isPartial: loose.length < held.length,
    state: breatheAgain({ ...state, inventory, drops: [...state.drops, ...fallen] }),
  };
};

export const listDrops = ({ drops }, { regionId, buildingId = null }) =>
  drops.filter((drop) => drop.regionId === regionId && drop.buildingId === buildingId);

export const takeDrop = (state, dropId) => {
  const drop = state.drops.find((candidate) => candidate.dropId === dropId);
  if (!drop) return failure(FailureReason.NOTHING_HERE);
  const result = moveStack([drop.slot], state.inventory, 0, capacityOf(state));
  if (!result.ok) return result;
  const [slot] = result.from;
  const drops = state.drops.flatMap((other) => {
    if (other !== drop) return other;
    return slot === null ? [] : { ...drop, slot };
  });
  return {
    ok: true,
    itemId: drop.slot.itemId,
    moved: result.moved,
    left: slot?.quantity ?? 0,
    state: breatheAgain({ ...state, inventory: result.to, drops }),
  };
};

export const advanceDrops = (drops, gameTime) =>
  drops.length === 0
    ? drops
    : drops
        .map((drop) => ({ ...drop, remainingMs: drop.remainingMs - gameTime }))
        .filter(({ remainingMs }) => remainingMs > 0);

export const ageDrops = (drops, hours) => {
  if (drops.length === 0) return drops;
  const slots = ageFood(drops.map(({ slot }) => slot), hours);
  return drops.map((drop, index) => ({ ...drop, slot: slots[index] }));
};
