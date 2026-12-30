import { HeroineSheet } from './people/heroineSheets.js';
import { Season } from './domain/time/calendar.js';

export const TextureKey = Object.freeze({
  TERRAIN: 'terrain',
  PROPS: 'props',
  PLAYER: HeroineSheet.PLAYER,
  CROPS: 'crops',
  ITEMS: 'items',
  VILLAGERS: 'villagers',
  GRANDFATHER: 'grandfather',
  SLEEPERS: 'sleepers',
  INTERIORS: 'interiors',
  ANIMALS: 'animals',
  REST: HeroineSheet.REST,
  CARE: HeroineSheet.CARE,
  WORK: HeroineSheet.WORK,
  WEATHER: 'weather',
  FESTIVE: 'festive',
  LIGHTHOUSE: 'lighthouse-props',
  LIGHTHOUSE_ROOMS: 'lighthouse-rooms',
  LIGHT_BEAM: 'light-beam',
  FOG: 'fog',
  CLOUDS: 'clouds',
  SPRING_PROPS: 'props-spring',
  SUMMER_PROPS: 'props-summer',
  AUTUMN_PROPS: 'props-autumn',
  WINTER_PROPS: 'props-winter',
  SPRING_WEEDS: 'weeds-spring',
  SUMMER_WEEDS: 'weeds-summer',
  AUTUMN_WEEDS: 'weeds-autumn',
  WINTER_WEEDS: 'weeds-winter',
  STONEWORK: 'stonework',
  SNOWY_STONEWORK: 'stonework-snowy',
  FURNITURE: 'home-furniture',
  SPRING_ANNEXES: 'annexes-spring',
  SUMMER_ANNEXES: 'annexes-summer',
  AUTUMN_ANNEXES: 'annexes-autumn',
  WINTER_ANNEXES: 'annexes-winter',
  SPRING_FOREST: 'forest-spring',
  SUMMER_FOREST: 'forest-summer',
  AUTUMN_FOREST: 'forest-autumn',
  WINTER_FOREST: 'forest-winter',
  SEA_PROPS: 'sea-props',
  SEA_ANIMALS: 'sea-animals',
  SWIMMER: 'swimmer',
  ROWBOAT: 'rowboat',
  WAVES: 'waves',
  REEF_WALL: 'reef-wall',
  CAUSTICS: 'caustics',
  SUN_SHAFT: 'sun-shaft',
  BUBBLE: 'bubble',
  RIPPLE: 'ripple',
  SUMMER_TERRAIN: 'terrain-summer',
  AUTUMN_TERRAIN: 'terrain-autumn',
  WINTER_TERRAIN: 'terrain-winter',
});

const attire = ({ terrain, props, weeds, annexes, forest, stonework = TextureKey.STONEWORK }) =>
  Object.freeze({ terrain, props, weeds, annexes, forest, stonework });

export const EVERYDAY_ATTIRE = attire({
  terrain: TextureKey.TERRAIN,
  props: TextureKey.PROPS,
  weeds: TextureKey.SPRING_WEEDS,
  annexes: TextureKey.SPRING_ANNEXES,
  forest: TextureKey.SPRING_FOREST,
});

export const SEASON_ATTIRE = Object.freeze({
  [Season.SPRING]: attire({
    terrain: TextureKey.TERRAIN,
    props: TextureKey.SPRING_PROPS,
    weeds: TextureKey.SPRING_WEEDS,
    annexes: TextureKey.SPRING_ANNEXES,
    forest: TextureKey.SPRING_FOREST,
  }),
  [Season.SUMMER]: attire({
    terrain: TextureKey.SUMMER_TERRAIN,
    props: TextureKey.SUMMER_PROPS,
    weeds: TextureKey.SUMMER_WEEDS,
    annexes: TextureKey.SUMMER_ANNEXES,
    forest: TextureKey.SUMMER_FOREST,
  }),
  [Season.AUTUMN]: attire({
    terrain: TextureKey.AUTUMN_TERRAIN,
    props: TextureKey.AUTUMN_PROPS,
    weeds: TextureKey.AUTUMN_WEEDS,
    annexes: TextureKey.AUTUMN_ANNEXES,
    forest: TextureKey.AUTUMN_FOREST,
  }),
  [Season.WINTER]: attire({
    terrain: TextureKey.WINTER_TERRAIN,
    props: TextureKey.WINTER_PROPS,
    weeds: TextureKey.WINTER_WEEDS,
    annexes: TextureKey.WINTER_ANNEXES,
    forest: TextureKey.WINTER_FOREST,
    stonework: TextureKey.SNOWY_STONEWORK,
  }),
});

export const WeatherFrame = Object.freeze({
  RAIN: 'rain',
  SPLASHES: Object.freeze(['splash-0', 'splash-1']),
  FLAKES: Object.freeze(['flake-0', 'flake-1', 'flake-2']),
  LEAVES: Object.freeze(['leaf-0', 'leaf-1', 'leaf-2']),
  PETAL: 'petal',
  POLLEN: 'pollen',
  RAINY_WINDOW: 'window-rain',
  SNOWY_WINDOW: 'window-snow',
});

export const EffectFrame = Object.freeze({
  SHADOW: 'shadow',
  SMOKE: 'smoke',
  TARGET: 'target',
  DIRT: 'dirt',
  DROP: 'drop',
  GLINT: 'glint',
  MARK_OFFER: 'mark-offer',
  MARK_READY: 'mark-ready',
  MARK_TALK: 'mark-talk',
  MARK_ENTER: 'mark-enter',
  MARK_LETTER: 'mark-letter',
  MARK_LOOK: 'mark-look',
  MARK_TAKE: 'mark-take',
  MARK_CHAT: 'mark-chat',
  GLOW: 'glow',
  CHIP: 'chip',
  SHARD: 'shard',
  LEAF: 'leaf',
  BOBBER: 'bobber',
  RIPPLE: 'ripple',
  FOAM: Object.freeze(['foam-0', 'foam-1', 'foam-2']),
  SPARKLES: Object.freeze(['sparkle-0', 'sparkle-1', 'sparkle-2', 'sparkle-3']),
});

export const ASSETS_PATH = `${import.meta.env.BASE_URL}assets`;
export const CROP_FRAME = Object.freeze({ frameWidth: 16, frameHeight: 24 });
export const ITEM_FRAME = Object.freeze({ frameWidth: 16, frameHeight: 16 });
export const ANIMAL_FRAME = Object.freeze({ frameWidth: 22, frameHeight: 22 });
