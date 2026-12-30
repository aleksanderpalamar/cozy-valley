import { isWithinReach } from './npcs.js';

export const InteractionKind = Object.freeze({
  TALK: 'talk',
  DOOR: 'door',
  INSPECT: 'inspect',
  GATHER: 'gather',
  FIXTURE: 'fixture',
  ANIMAL: 'animal',
  WATER: 'water',
  BOOKS: 'books',
  MENU: 'menu',
  SIGN: 'sign',
  FESTIVAL: 'festival',
  SLEEPER: 'sleeper',
  SEA: 'sea',
  WILDLIFE: 'wildlife',
  DROP: 'drop',
});

const DOOR_REACH = 18;
const POINT_REACH = 24;
const SPOT_REACH = 18;
const FIXTURE_REACH = 20;
const ANIMAL_REACH = 16;
const WATER_REACH = 20;
const BOOKS_REACH = 22;
const MENU_REACH = 22;
const SIGN_REACH = 26;
const SEARCH_REACH = 14;
const FESTIVAL_REACH = 20;
const SLEEPER_REACH = 24;
const SEA_REACH = 30;
const WILDLIFE_REACH = 32;
const DROP_REACH = 20;

const distanceBetween = (first, second) => Math.hypot(first.x - second.x, first.y - second.y);

const clamp = (value, lowest, highest) => Math.min(Math.max(value, lowest), highest);

const closestPointOf = ({ x, y, area }, position) =>
  area
    ? { x: clamp(position.x, area.left, area.right), y: clamp(position.y, area.top, area.bottom) }
    : { x, y };

const within = (position, places, reach, kind) =>
  places
    .map((place) => ({
      distance: distanceBetween(closestPointOf(place, position), position),
      interaction: { kind, ...place },
    }))
    .filter(({ distance }) => distance <= reach);

const findTalks = (position, villagers) =>
  villagers
    .filter((villager) => isWithinReach(villager, position))
    .map((villager) => ({
      distance: distanceBetween(villager, position),
      interaction: { kind: InteractionKind.TALK, npcId: villager.npcId },
    }));

const isSearch = ({ hostLabel = null }) => hostLabel !== null;

const findSigns = (position, signs) => [
  ...within(position, signs.filter(isSearch), SEARCH_REACH, InteractionKind.SIGN),
  ...within(position, signs.filter((sign) => !isSearch(sign)), SIGN_REACH, InteractionKind.SIGN),
];

const findFurniture = (position, { points, books, menus }) => [
  ...within(position, points, POINT_REACH, InteractionKind.INSPECT),
  ...within(position, books, BOOKS_REACH, InteractionKind.BOOKS),
  ...within(position, menus, MENU_REACH, InteractionKind.MENU),
];

const findCrossing = (position, crossings) => {
  const [nearest] = within(position, crossings, SEA_REACH, InteractionKind.SEA).sort(
    (first, second) => first.distance - second.distance,
  );
  return nearest?.interaction ?? null;
};

export const resolveInteraction = (
  position,
  {
    villagers = [],
    doors = [],
    points = [],
    spots = [],
    fixtures = [],
    animals = [],
    waters = [],
    books = [],
    menus = [],
    signs = [],
    stations = [],
    sleepers = [],
    crossings = [],
    wildlife = [],
    drops = [],
  },
) => {
  const found = findSigns(position, signs);
  const isSearching = found.some(({ interaction }) => isSearch(interaction));
  const [nearest] = [
    ...findTalks(position, villagers),
    ...within(position, doors, DOOR_REACH, InteractionKind.DOOR),
    ...(isSearching ? [] : findFurniture(position, { points, books, menus })),
    ...within(position, spots, SPOT_REACH, InteractionKind.GATHER),
    ...within(position, fixtures, FIXTURE_REACH, InteractionKind.FIXTURE),
    ...within(position, animals, ANIMAL_REACH, InteractionKind.ANIMAL),
    ...within(position, waters, WATER_REACH, InteractionKind.WATER),
    ...found,
    ...within(position, stations, FESTIVAL_REACH, InteractionKind.FESTIVAL),
    ...within(position, sleepers, SLEEPER_REACH, InteractionKind.SLEEPER),
    ...within(position, wildlife, WILDLIFE_REACH, InteractionKind.WILDLIFE),
    ...within(position, drops, DROP_REACH, InteractionKind.DROP),
  ].sort((first, second) => first.distance - second.distance);
  return nearest?.interaction ?? findCrossing(position, crossings);
};
