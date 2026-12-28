import { FestiveProp } from './festiveProps.js';
import { ItemId } from '../items.js';
import { RegionId } from '../regionIds.js';
import { Season } from '../time/calendar.js';
import { atTime } from '../time/timeConfig.js';
import { ActivityId, FestivalId } from './festivalIds.js';

const festival = ({ opens, closes, activities, gift, ...details }) =>
  Object.freeze({
    ...details,
    opensAt: atTime(opens),
    closesAt: atTime(closes),
    activities: Object.freeze(activities),
    gift: Object.freeze(gift),
  });

export const FESTIVALS = Object.freeze({
  [FestivalId.FIRST_FLOWERS]: festival({
    name: 'Festa das Primeiras Flores',
    season: Season.SPRING,
    seasonDay: 6,
    opens: 10,
    closes: 18,
    regionId: RegionId.VILLAGE,
    place: 'na praça da vila',
    activities: [ActivityId.BOUQUET, ActivityId.SEED_SWAP, ActivityId.COMMUNITY_BED],
    keepsake: FestiveProp.PRESSED_FLOWERS,
    gift: { itemId: ItemId.STRAWBERRY_SEEDS, quantity: 3 },
  }),
  [FestivalId.SUN_ARRIVAL]: festival({
    name: 'Festa da Chegada do Sol',
    season: Season.SUMMER,
    seasonDay: 5,
    opens: 14,
    closes: 20,
    regionId: RegionId.BEACH,
    place: 'na praia do farol',
    activities: [ActivityId.MOSAIC, ActivityId.REFRESHMENTS, ActivityId.SUNSET],
    keepsake: FestiveProp.SAND_JAR,
    gift: { itemId: ItemId.BERRY_JUICE, quantity: 1 },
  }),
  [FestivalId.HARVEST]: festival({
    name: 'Festa da Colheita',
    season: Season.AUTUMN,
    seasonDay: 5,
    opens: 10,
    closes: 18,
    regionId: RegionId.VILLAGE,
    place: 'na praça da vila',
    activities: [ActivityId.BASKETS, ActivityId.SHARED_TABLE],
    keepsake: FestiveProp.LEAF_WREATH,
    gift: { itemId: ItemId.KALE_SEEDS, quantity: 3 },
  }),
  [FestivalId.LIGHTS]: festival({
    name: 'Festa das Luzes e do Aconchego',
    season: Season.WINTER,
    seasonDay: 5,
    opens: 15,
    closes: 20,
    regionId: RegionId.VILLAGE,
    place: 'na praça da vila, com o caldeirão aceso na cantina',
    activities: [
      ActivityId.LANTERNS,
      ActivityId.CAULDRON,
      ActivityId.DANCE,
      ActivityId.QUIET_LIGHTS,
    ],
    keepsake: FestiveProp.PAPER_LANTERN,
    gift: { itemId: ItemId.PINE_NUT, quantity: 3 },
  }),
});
