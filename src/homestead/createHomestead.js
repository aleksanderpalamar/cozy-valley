import { BagPage } from '../bag/bagSession.js';
import { HOME_CHEST_ID } from '../domain/chests.js';
import { findBuilding } from '../domain/construction.js';
import { FixtureId, findFixtures, findPlacedChests } from '../domain/fixtures.js';
import { collectProduct, fillTrough, findResidents, isHungry } from '../domain/husbandry.js';
import { PROPERTY_ID } from '../domain/property.js';
import { isNightAt } from '../domain/time/dayPeriod.js';
import { STRUCTURES } from '../domain/structures.js';
import { FAILURE_MESSAGES } from '../failureMessages.js';
import { createLastRead } from '../world/lastRead.js';
import { liftProduce } from '../farming/actionEffects.js';
import { ITEM_CATALOG } from '../itemCatalog.js';
import { createAnimalsView } from './animalsView.js';

const MESSAGE_DURATION_MS = 3000;

const describeMood = (animal) => {
  if (animal.hasProduct) return `${animal.name} estufa o peito. Tem ovo no ninho!`;
  if (isHungry(animal)) return `${animal.name} olha para o comedouro vazio.`;
  return `${animal.name} fecha os olhos e cacareja baixinho.`;
};

const resolveTroughFrame = ({ kind, feed }) => {
  if (feed === 0) return 'trough-0';
  return feed > STRUCTURES[kind].troughSize / 2 ? 'trough-2' : 'trough-1';
};

export const createHomestead = (scene, context) => {
  const { regionId, map, landscape, buildingId, store, announcer, props, bag, rest, seats } = context;
  const readFixtures = createLastRead((current) => findFixtures(current, regionId));
  const fixtures = readFixtures(map);
  const nests = fixtures.filter(({ fixtureId }) => fixtureId === FixtureId.NEST);
  const troughs = fixtures.filter(({ fixtureId }) => fixtureId === FixtureId.TROUGH);
  const view = createAnimalsView(scene, map, {
    isSleepy: () => isNightAt(store.state.clock),
  });
  const announce = (text) => announcer.announce(text, MESSAGE_DURATION_MS);

  const residents = () => findResidents(store.state.homestead, buildingId);
  const residentAt = (nest) => residents()[nests.indexOf(nest)] ?? null;

  const settle = (result, describe) => {
    if (!result.ok) {
      announce(FAILURE_MESSAGES[result.reason]);
      return false;
    }
    store.update(result.state);
    announce(describe(result));
    return true;
  };

  const feed = () =>
    settle(fillTrough(store.state, buildingId), ({ amount }) => `+${amount} de ração no comedouro.`);

  const collect = ({ animalId, x, y }) => {
    const result = collectProduct(store.state, animalId);
    const isDone = settle(
      result,
      ({ animal, itemId }) => `+1 ${ITEM_CATALOG[itemId].name}. Que gentileza, ${animal.name}!`,
    );
    if (isDone) liftProduce(scene, x, y - 16, result.itemId);
  };

  const isUsable = ({ fixtureId }) => fixtureId !== FixtureId.NEST;
  const listReadyNests = () =>
    nests
      .filter((nest) => residentAt(nest)?.hasProduct)
      .map((nest) => ({ ...nest, animalId: residentAt(nest).animalId }));

  const listPlacedChests = () =>
    regionId === PROPERTY_ID ? findPlacedChests(store.state) : [];

  const renderFixtures = () => {
    nests.forEach((nest) =>
      props.find(nest).setFrame(residentAt(nest)?.hasProduct ? 'nest-1' : 'nest-0'),
    );
    const building = findBuilding(store.state.homestead, buildingId);
    if (building) troughs.forEach((trough) => props.find(trough).setFrame(resolveTroughFrame(building)));
  };

  return {
    get fixtures() {
      return [...readFixtures(landscape.current).filter(isUsable), ...listReadyNests(), ...listPlacedChests()];
    },
    get animals() {
      return residents().map(({ animalId, name }) => ({
        animalId,
        label: `Fazer carinho: ${name}`,
        ...view.positionOf(animalId),
      }));
    },
    useFixture(fixture) {
      switch (fixture.fixtureId) {
        case FixtureId.CHEST:
          return bag.openChest(fixture.furnitureId ?? fixture.buildingId ?? buildingId ?? HOME_CHEST_ID);
        case FixtureId.WORKBENCH:
          return bag.open(BagPage.CRAFT);
        case FixtureId.STOVE:
          return bag.open(BagPage.COOK);
        case FixtureId.BED:
          return rest.open();
        case FixtureId.SEAT:
          return seats.open(fixture);
        case FixtureId.STUDY:
          return bag.open(BagPage.ALMANAC);
        case FixtureId.TROUGH:
          return feed();
        default:
          return collect(fixture);
      }
    },
    pet({ animalId }) {
      const animal = residents().find((resident) => resident.animalId === animalId);
      view.cuddle(animalId);
      announce(describeMood(animal));
    },
    update() {
      view.render(residents());
      renderFixtures();
    },
  };
};
