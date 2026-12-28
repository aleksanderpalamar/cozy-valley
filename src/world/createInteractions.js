import { InteractionKind, resolveInteraction } from '../domain/interaction.js';
import { performInteraction } from './performInteraction.js';

export const createInteractions = ({ player, gameplay }) => {
  const { village, doors, exploration, homestead, hydration, building, reading, dining, legends, festival, isBusy } = gameplay;

  const listPlaces = () => ({
    doors: doors.doors,
    points: exploration.points,
    spots: exploration.spots,
    fixtures: homestead.fixtures,
    animals: homestead.animals,
    waters: hydration.places,
    books: reading.places,
    menus: dining.places,
    signs: legends.signs,
    stations: festival.places,
    sleepers: village.sleepers,
  });

  const asWater = (source) => source && { kind: InteractionKind.WATER, ...source };
  const findWater = () => asWater(hydration.refillSource ?? hydration.shore);

  const find = () => {
    if (isBusy() || building.isActive()) return null;
    const places = { villagers: village.villagers, ...listPlaces() };
    return (
      asWater(hydration.refillSource) ??
      resolveInteraction(player.position, places) ??
      findWater()
    );
  };

  return {
    listPlaces,
    find,
    findWater,
    perform: (interaction) => performInteraction(interaction, gameplay),
    interact() {
      if (isBusy()) return;
      if (building.isActive()) building.confirm();
      else performInteraction(find(), gameplay);
    },
  };
};
