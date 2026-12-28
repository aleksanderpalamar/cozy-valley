import { EventTrack } from '../domain/soundscape/performance.js';
import { PlaceTrack } from '../domain/soundscape/regionalMusic.js';
import { Track } from '../domain/soundscape/seasonalTrack.js';
import { Pass, arrange } from './arrangement.js';
import { AUTUMN_DAY } from './scores/autumnDay.js';
import { AUTUMN_NIGHT } from './scores/autumnNight.js';
import { CEMETERY } from './scores/cemetery.js';
import { COMMUNITY_DANCE } from './scores/communityDance.js';
import { SPRING_DAY } from './scores/springDay.js';
import { SPRING_NIGHT } from './scores/springNight.js';
import { SUMMER_DAY } from './scores/summerDay.js';
import { SUMMER_NIGHT } from './scores/summerNight.js';
import { WINTER_DAY } from './scores/winterDay.js';
import { WINTER_NIGHT } from './scores/winterNight.js';

const DAY_PASSES = Object.freeze([Pass.FULL, Pass.GENTLE]);
const NIGHT_PASSES = Object.freeze([Pass.FULL]);

const NIGHT_LEVEL = 0.7;

const byDay = (score) => Object.freeze({ score, passes: DAY_PASSES, level: 1 });
const byNight = (score) => Object.freeze({ score, passes: NIGHT_PASSES, level: NIGHT_LEVEL });

export const SONGBOOK = Object.freeze({
  [Track.SPRING_DAY]: byDay(SPRING_DAY),
  [Track.SPRING_NIGHT]: byNight(SPRING_NIGHT),
  [Track.SUMMER_DAY]: byDay(SUMMER_DAY),
  [Track.SUMMER_NIGHT]: byNight(SUMMER_NIGHT),
  [Track.AUTUMN_DAY]: byDay(AUTUMN_DAY),
  [Track.AUTUMN_NIGHT]: byNight(AUTUMN_NIGHT),
  [Track.WINTER_DAY]: byDay(WINTER_DAY),
  [Track.WINTER_NIGHT]: byNight(WINTER_NIGHT),
  [PlaceTrack.CEMETERY]: byNight(CEMETERY),
  [EventTrack.COMMUNITY_DANCE]: byDay(COMMUNITY_DANCE),
});

const arranged = new Map();

export const openSong = (track) => {
  if (!arranged.has(track)) {
    const { score, passes, level } = SONGBOOK[track];
    arranged.set(track, arrange(score, { passes, level }));
  }
  return arranged.get(track);
};
