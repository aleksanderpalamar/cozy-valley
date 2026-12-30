import { createGroup, moveGroup } from '../domain/sea/fauna/animals.js';
import { energyOf } from '../domain/sea/fauna/daily.js';
import { listLife } from '../domain/sea/seaLife.js';
import { isAtSea, isSubmerged } from '../domain/sea/seaPlaces.js';
import { isSighted } from '../domain/sea/sightings.js';
import { FLORA } from '../domain/sea/speciesIds.js';
import { TILE_SIZE } from '../domain/terrain.js';
import { createAnimalSprite } from './animalSprite.js';
import { labelSighting } from './seaMessages.js';

const SIGHT = 40;
const MARGIN = 96;
const DISTANT_EVERY = 0.25;
const NOTHING = Object.freeze([]);
const NO_WILDLIFE = Object.freeze({ listUnseen: () => NOTHING, update: () => {} });

const listFlora = ({ props }) =>
  props
    .filter(({ type }) => type in FLORA)
    .map(({ type, column, row }) => ({
      speciesId: FLORA[type],
      x: (column + 0.5) * TILE_SIZE,
      y: (row + 0.5) * TILE_SIZE,
    }));

const isNear = ({ x, y }, position) => Math.abs(x - position.x) < SIGHT && Math.abs(y - position.y) < SIGHT;

const isInView = (view, { x, y }) =>
  x > view.x - MARGIN && x < view.right + MARGIN && y > view.y - MARGIN && y < view.bottom + MARGIN;

export const createWildlife = (scene, { regionId, map, player, store, visualEffects }) => {
  if (!isAtSea(regionId)) return NO_WILDLIFE;
  const flora = listFlora(map);
  const isDeep = isSubmerged(regionId);
  const schools = listLife(regionId).map((group) => ({ ...createGroup(group, map, Math.random), waited: 0 }));
  const sprites = schools.flatMap(({ animals }) =>
    animals.map((animal) => createAnimalSprite(scene, animal, { isDeep, visualEffects })),
  );

  const readDiver = () => {
    const { x, y } = player.position;
    return { x, y, isMoving: player.isWalking };
  };

  const move = (school, diver, seconds) => {
    const { worldView } = scene.cameras.main;
    school.waited += seconds;
    const isWatched = school.animals.some((animal) => isInView(worldView, animal));
    if (!isWatched && school.waited < DISTANT_EVERY) return;
    const energy = energyOf(school.group.speciesId, store.state.clock);
    moveGroup(school, { map, diver, energy, seconds: school.waited, random: Math.random });
    school.waited = 0;
  };

  return {
    listUnseen() {
      const animals = schools.flatMap((school) => school.animals);
      return [...animals, ...flora]
        .filter((being) => isNear(being, player.position) && !isSighted(store.state, being.speciesId))
        .map(({ speciesId, x, y }) => ({ speciesId, x, y, label: labelSighting(speciesId) }));
    },
    update(seconds) {
      const diver = readDiver();
      const { worldView } = scene.cameras.main;
      schools.forEach((school) => move(school, diver, seconds));
      sprites.forEach((sprite) => sprite.render(seconds, isInView(worldView, sprite.animal)));
    },
  };
};
