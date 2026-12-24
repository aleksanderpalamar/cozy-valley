import { resolveInteraction } from '../domain/interaction.js';
import { performInteraction } from './performInteraction.js';

export const createInteractions = ({ player, gameplay }) => {
  const { village, doors, exploration, homestead, building, isBusy } = gameplay;

  const listPlaces = () => ({
    doors: doors.doors,
    points: exploration.points,
    spots: exploration.spots,
    fixtures: homestead.fixtures,
    animals: homestead.animals,
  });

  const find = () => {
    if (isBusy() || building.isActive()) return null;
    return resolveInteraction(player.position, { villagers: village.villagers, ...listPlaces() });
  };

  return {
    listPlaces,
    find,
    perform: (interaction) => performInteraction(interaction, gameplay),
    interact() {
      if (isBusy()) return;
      if (building.isActive()) building.confirm();
      else performInteraction(find(), gameplay);
    },
  };
};
