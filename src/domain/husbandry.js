import { earnCoins } from './commerce.js';
import { findBuilding, updateBuilding } from './construction.js';
import { FailureReason, failure } from './failureReason.js';
import { countItem, removeItem } from './inventory.js';
import { SPECIES } from './livestock.js';
import { pickUp } from './load.js';
import { STRUCTURES } from './structures.js';

const PRODUCTS_PER_COLLECTION = 1;

export const isHungry = ({ fedMs, hasProduct }) => fedMs === 0 && !hasProduct;

export const findResidents = ({ animals }, buildingId) =>
  animals.filter(({ homeId }) => homeId === buildingId);

export const findHome = (homestead, speciesId) =>
  homestead.buildings.find(
    ({ buildingId, kind }) =>
      kind === SPECIES[speciesId].home &&
      findResidents(homestead, buildingId).length < STRUCTURES[kind].stalls,
  ) ?? null;

const chooseName = ({ animals }, { names, title }) =>
  names.find((name) => !animals.some((animal) => animal.name === name)) ?? title;

const withAnimals = (state, animals, changes = {}) => ({
  ...state,
  ...changes,
  homestead: { ...state.homestead, ...changes.homestead, animals },
});

export const adoptAnimal = (state, speciesId) => {
  if (!Object.hasOwn(SPECIES, speciesId)) return failure(FailureReason.NOT_USABLE);
  const { homestead, economy } = state;
  const species = SPECIES[speciesId];
  const home = findHome(homestead, speciesId);
  if (home === null) return failure(FailureReason.NO_HOME);
  if (economy.balance < species.price) return failure(FailureReason.NOT_ENOUGH_COINS);

  const lastId = homestead.lastId + 1;
  const animal = {
    animalId: `a${lastId}`,
    speciesId,
    name: chooseName(homestead, species),
    homeId: home.buildingId,
    fedMs: 0,
    hasProduct: false,
  };
  return {
    ok: true,
    animal,
    price: species.price,
    state: withAnimals(state, [...homestead.animals, animal], {
      economy: earnCoins(economy, -species.price),
      homestead: { lastId },
    }),
  };
};

export const collectProduct = (state, animalId) => {
  const { animals } = state.homestead;
  const animal = animals.find((candidate) => candidate.animalId === animalId);
  if (!animal?.hasProduct) return failure(FailureReason.NOTHING_READY);

  const { product } = SPECIES[animal.speciesId];
  const addition = pickUp(state, [{ itemId: product, quantity: PRODUCTS_PER_COLLECTION }]);
  if (!addition.ok) return addition;
  const next = animals.map((other) => (other === animal ? { ...other, hasProduct: false } : other));
  return {
    ok: true,
    animal,
    itemId: product,
    state: withAnimals(state, next, { inventory: addition.inventory }),
  };
};

const findFeed = (kind) =>
  Object.values(SPECIES).find(({ home }) => home === kind)?.feed ?? null;

export const fillTrough = (state, buildingId) => {
  const building = findBuilding(state.homestead, buildingId);
  const itemId = building && findFeed(building.kind);
  if (!itemId) return failure(FailureReason.NOT_USABLE);

  const room = STRUCTURES[building.kind].troughSize - building.feed;
  if (room <= 0) return failure(FailureReason.TROUGH_FULL);
  const amount = Math.min(room, countItem(state.inventory, itemId));
  if (amount === 0) return failure(FailureReason.NO_FEED);

  const { inventory } = removeItem(state.inventory, itemId, amount);
  const fed = updateBuilding(state, buildingId, { feed: building.feed + amount });
  return { ok: true, amount, state: { ...fed, inventory } };
};

const digest = (animal, elapsedMs) => {
  const fedMs = Math.max(0, animal.fedMs - elapsedMs);
  return { ...animal, fedMs, hasProduct: fedMs === 0 };
};

export const advanceAnimals = (homestead, elapsedMs) => {
  const troughs = new Map(homestead.buildings.map(({ buildingId, feed }) => [buildingId, feed]));
  const advance = (animal) => {
    if (animal.hasProduct) return animal;
    if (animal.fedMs > 0) return digest(animal, elapsedMs);
    const feed = troughs.get(animal.homeId) ?? 0;
    if (feed === 0) return animal;
    troughs.set(animal.homeId, feed - 1);
    return digest({ ...animal, fedMs: SPECIES[animal.speciesId].productMs }, elapsedMs);
  };

  const animals = homestead.animals.map(advance);
  if (animals.every((animal, index) => animal === homestead.animals[index])) return homestead;
  const hasEaten = homestead.buildings.some(
    ({ buildingId, feed }) => troughs.get(buildingId) !== feed,
  );
  const buildings = hasEaten
    ? homestead.buildings.map((building) => ({
        ...building,
        feed: troughs.get(building.buildingId),
      }))
    : homestead.buildings;
  return { ...homestead, animals, buildings };
};

const countReady = ({ animals }) => animals.filter(({ hasProduct }) => hasProduct).length;

export const hasHomesteadChanged = (previous, current) =>
  previous.buildings !== current.buildings ||
  previous.animals.length !== current.animals.length ||
  countReady(previous) !== countReady(current);
