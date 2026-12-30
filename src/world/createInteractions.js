import { InteractionKind, resolveInteraction } from '../domain/interaction.js';
import { performInteraction } from './performInteraction.js';

export const createInteractions = ({ player, gameplay }) => {
  const { village, doors, exploration, homestead, hydration, reading, dining, legends, festival, sea, drops, isBusy } = gameplay;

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
    crossings: sea.crossings,
    wildlife: sea.wildlife,
    drops: drops.places,
  });

  const asWater = (source) => source && { kind: InteractionKind.WATER, ...source };
  const findRefill = () => (sea.isAtSea ? null : asWater(hydration.refillSource));
  const findWater = () => (sea.isAtSea ? null : findRefill() ?? asWater(hydration.shore));

  const find = () => {
    if (isBusy()) return null;
    const places = { villagers: village.villagers, ...listPlaces() };
    return (
      sea.urgent ??
      findRefill() ??
      resolveInteraction(player.position, places) ??
      sea.fallback ??
      findWater()
    );
  };

  return {
    listPlaces,
    find,
    findWater,
    perform: (interaction) => performInteraction(interaction, gameplay),
    interact() {
      if (!isBusy()) performInteraction(find(), gameplay);
    },
  };
};
