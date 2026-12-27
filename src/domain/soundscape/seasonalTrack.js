import { RegionId } from '../regionIds.js';
import { Season, seasonOf } from '../time/calendar.js';
import { resolveDaylight } from '../time/daylight.js';
import { biomeOf } from './ambientBeds.js';

export const Track = Object.freeze({
  SPRING_DAY: 'spring-day',
  SPRING_NIGHT: 'spring-night',
  SUMMER_DAY: 'summer-day',
  SUMMER_NIGHT: 'summer-night',
  AUTUMN_DAY: 'autumn-day',
  AUTUMN_NIGHT: 'autumn-night',
  WINTER_DAY: 'winter-day',
  WINTER_NIGHT: 'winter-night',
});

const LAMPS_TAKE_OVER = 0.5;
const PLACES_WITH_MUSIC = Object.freeze([RegionId.FARM, RegionId.ROAD, RegionId.VILLAGE, RegionId.BEACH]);

const SEASON_TRACKS = Object.freeze({
  [Season.SPRING]: Object.freeze({ day: Track.SPRING_DAY, night: Track.SPRING_NIGHT }),
  [Season.SUMMER]: Object.freeze({ day: Track.SUMMER_DAY, night: Track.SUMMER_NIGHT }),
  [Season.AUTUMN]: Object.freeze({ day: Track.AUTUMN_DAY, night: Track.AUTUMN_NIGHT }),
  [Season.WINTER]: Object.freeze({ day: Track.WINTER_DAY, night: Track.WINTER_NIGHT }),
});

const hasMusic = ({ location }) =>
  PLACES_WITH_MUSIC.includes(biomeOf(location?.regionId ?? RegionId.FARM));

export const chooseTrack = (state) => {
  if (!hasMusic(state)) return null;
  const { day, night } = SEASON_TRACKS[seasonOf(state)];
  return resolveDaylight(state.clock).lamps < LAMPS_TAKE_OVER ? day : night;
};
