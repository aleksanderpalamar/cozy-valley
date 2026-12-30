import { RegionId } from '../regionIds.js';
import { keyframe, readCurve } from '../time/dayCurve.js';
import { Season } from '../time/calendar.js';
import { atTime } from '../time/timeConfig.js';
import { NatureCall } from './soundCues.js';
import { SourceKind } from './soundSources.js';

export const Spot = Object.freeze({ TREE: 'tree', SHORE: 'shore', SEA: 'sea', AROUND: 'around' });

export const SPOT_SOURCES = Object.freeze({
  [Spot.TREE]: Object.freeze([SourceKind.TREE]),
  [Spot.SHORE]: Object.freeze([SourceKind.LAKE, SourceKind.RIVER]),
  [Spot.SEA]: Object.freeze([SourceKind.SEA]),
});

const curve = (...frames) => {
  const keyframes = frames
    .map(([hour, value]) => keyframe(atTime(hour), value))
    .sort((first, second) => first.at - second.at);
  return (clock) => readCurve(keyframes, clock)[0];
};

const inSeasons = (spring, summer, autumn, winter) =>
  Object.freeze({
    [Season.SPRING]: spring,
    [Season.SUMMER]: summer,
    [Season.AUTUMN]: autumn,
    [Season.WINTER]: winter,
  });

const { FARM, ROAD, VILLAGE, RUINS, BEACH, CEMETERY, FOREST, OPEN_SEA } = RegionId;

const DAYTIME = curve([4.5, 0], [5.5, 0.7], [8, 1], [11, 0.7], [14, 0.5], [17, 0.8], [19, 0]);
const DAWN = curve([4.3, 0], [5.3, 1], [6.8, 1], [8, 0]);
const EVENING = curve([18, 0], [20, 1], [2, 0.7], [5, 0]);
const DEEP_NIGHT = curve([20.5, 0], [22, 1], [3.5, 1], [4.8, 0]);
const MORNING_DEW = curve([3, 0.6], [6, 1], [9, 0.5], [12, 0.2], [20, 0.2]);
const HOT_HOURS = curve([9.5, 0], [11.5, 1], [15.5, 1], [18, 0]);

const habit = (call, { every, hours, seasons, places, spot, range, rain = 0, level = 1 }) =>
  Object.freeze({ call, every, hours, seasons, places: Object.freeze(places), spot, range, rain, level });

export const HABITS = Object.freeze([
  habit(NatureCall.SONGBIRD, {
    every: 5.5,
    hours: DAYTIME,
    seasons: inSeasons(1, 0.75, 0.4, 0.14),
    places: { [FARM]: 1, [ROAD]: 1.2, [VILLAGE]: 0.7, [RUINS]: 0.4, [BEACH]: 0.25, [CEMETERY]: 0.6, [FOREST]: 0.45 },
    spot: Spot.TREE,
    range: 17,
    rain: 0.15,
  }),
  habit(NatureCall.DAWN_SONG, {
    every: 7,
    hours: DAWN,
    seasons: inSeasons(1, 0.8, 0.4, 0.12),
    places: { [FARM]: 1, [ROAD]: 1.1, [VILLAGE]: 0.8, [RUINS]: 0.4, [CEMETERY]: 0.8, [FOREST]: 0.8 },
    spot: Spot.TREE,
    range: 18,
    rain: 0.2,
  }),
  habit(NatureCall.OWL, {
    every: 34,
    hours: DEEP_NIGHT,
    seasons: inSeasons(0.8, 0.7, 1, 0.6),
    places: { [FARM]: 0.7, [ROAD]: 1.2, [RUINS]: 1, [VILLAGE]: 0.4, [CEMETERY]: 0.7, [FOREST]: 0.6 },
    spot: Spot.TREE,
    range: 20,
  }),
  habit(NatureCall.GULL, {
    every: 13,
    hours: DAYTIME,
    seasons: inSeasons(0.9, 1, 0.7, 0.45),
    places: { [BEACH]: 1, [OPEN_SEA]: 0.7 },
    spot: Spot.SEA,
    range: 36,
    rain: 0.2,
  }),
  habit(NatureCall.CRICKET, {
    every: 2.6,
    hours: EVENING,
    seasons: inSeasons(0.6, 1, 0.5, 0),
    places: { [FARM]: 1, [ROAD]: 1.1, [VILLAGE]: 0.7, [RUINS]: 0.8, [BEACH]: 0.3, [CEMETERY]: 0.8, [FOREST]: 0.7 },
    spot: Spot.AROUND,
    rain: 0.1,
    level: 0.7,
  }),
  habit(NatureCall.CICADA, {
    every: 16,
    hours: HOT_HOURS,
    seasons: inSeasons(0, 1, 0, 0),
    places: { [FARM]: 1, [ROAD]: 1.2, [RUINS]: 0.8, [VILLAGE]: 0.5, [CEMETERY]: 0.4, [FOREST]: 0.7 },
    spot: Spot.TREE,
    range: 17,
  }),
  habit(NatureCall.FROG, {
    every: 6,
    hours: EVENING,
    seasons: inSeasons(1, 0.8, 0.3, 0),
    places: { [FARM]: 1, [ROAD]: 0.7, [VILLAGE]: 0.8, [RUINS]: 0.9, [FOREST]: 0.6 },
    spot: Spot.SHORE,
    range: 13,
    rain: 1.4,
  }),
  habit(NatureCall.FISH_JUMP, {
    every: 19,
    hours: () => 1,
    seasons: inSeasons(1, 1, 0.7, 0.3),
    places: { [FARM]: 1, [ROAD]: 1, [VILLAGE]: 1, [RUINS]: 0.7, [FOREST]: 0.4 },
    spot: Spot.SHORE,
    range: 10,
    rain: 1,
  }),
  habit(NatureCall.FALLING_LEAVES, {
    every: 9,
    hours: () => 1,
    seasons: inSeasons(0, 0, 1, 0),
    places: { [FARM]: 1, [ROAD]: 1.3, [VILLAGE]: 0.8, [RUINS]: 0.8, [CEMETERY]: 1.2, [FOREST]: 1.3 },
    spot: Spot.TREE,
    range: 13,
    rain: 0.4,
  }),
  habit(NatureCall.GATE_CHIME, {
    every: 47,
    hours: () => 1,
    seasons: inSeasons(0.8, 0.6, 1, 1),
    places: { [CEMETERY]: 1 },
    spot: Spot.AROUND,
    level: 0.7,
  }),
  habit(NatureCall.BRANCH, {
    every: 21,
    hours: () => 1,
    seasons: inSeasons(0.8, 0.7, 1, 0.9),
    places: { [CEMETERY]: 1, [FOREST]: 1.4 },
    spot: Spot.TREE,
    range: 15,
    rain: 0.5,
  }),
  habit(NatureCall.TRUNK_CREAK, {
    every: 26,
    hours: () => 1,
    seasons: inSeasons(0.8, 0.6, 1, 1.1),
    places: { [FOREST]: 1 },
    spot: Spot.TREE,
    range: 13,
    rain: 1.3,
    level: 0.8,
  }),
  habit(NatureCall.CANOPY_DRIP, {
    every: 15,
    hours: MORNING_DEW,
    seasons: inSeasons(1, 0.7, 1, 0.3),
    places: { [FOREST]: 1 },
    spot: Spot.TREE,
    range: 9,
    rain: 5,
    level: 0.8,
  }),
]);
