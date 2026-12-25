import { InteractionKind, resolveInteraction } from '../domain/interaction.js';
import { performInteraction } from './performInteraction.js';

export const createInteractions = ({ player, gameplay }) => {
  const { village, doors, exploration, homestead, hydration, building, isBusy } = gameplay;

  const listPlaces = () => ({
    doors: doors.doors,
    points: exploration.points,
    spots: exploration.spots,
    fixtures: homestead.fixtures,
    animals: homestead.animals,
    waters: hydration.wells,
  });

  const findShore = () => {
    const { shore } = hydration;
    return shore && { kind: InteractionKind.WATER, ...shore };
  };

  const find = () => {
    if (isBusy() || building.isActive()) return null;
    const places = { villagers: village.villagers, ...listPlaces() };
    return resolveInteraction(player.position, places) ?? findShore();
  };

  return {
    listPlaces,
    find,
    findShore,
    perform: (interaction) => performInteraction(interaction, gameplay),
    interact() {
      if (isBusy()) return;
      if (building.isActive()) building.confirm();
      else performInteraction(find(), gameplay);
    },
  };
};
