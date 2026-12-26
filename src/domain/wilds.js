import { Prop } from './props.js';
import { tileKey } from './tiles.js';
import { timeBetween } from './time/clock.js';
import { GAME_HOUR } from './time/timeConfig.js';
import { pickVariant } from './variation.js';
import {
  GRACE_MS,
  SEASON_VIGOR,
  STAGGER_HOURS,
  THICKET_PERCENT,
  WEATHER_VIGOR,
  WILD_STAGES,
} from './wildConfig.js';

const WEED_PROPS = Object.freeze(WILD_STAGES.map(({ prop }) => prop));

export const isWeed = ({ type }) => WEED_PROPS.includes(type);

export const createWilds = () => ({ growthMs: 0, tended: {} });

export const isTended = ({ wilds }, tile) => Object.hasOwn(wilds.tended, tileKey(tile));

export const tendTiles = ({ wilds, clock }, tiles) => {
  const record = { day: clock.day, minutes: clock.minutes, growthMs: wilds.growthMs };
  const renewed = Object.fromEntries(tiles.map((tile) => [tileKey(tile), record]));
  return { ...wilds, tended: { ...wilds.tended, ...renewed } };
};

export const advanceWilds = (wilds, elapsedMs, { season, weather }) => ({
  ...wilds,
  growthMs: wilds.growthMs + elapsedMs * SEASON_VIGOR[season] * WEATHER_VIGOR[weather],
});

const staggerOf = ({ column, row }) => pickVariant(row, column, STAGGER_HOURS) * GAME_HOUR;

const canHost = ({ column, row }, prop) =>
  prop !== Prop.WEED_THICKET || pickVariant(column, row, 100) < THICKET_PERCENT;

export const wildStageAt = ({ wilds, clock }, tile) => {
  const record = wilds.tended[tileKey(tile)];
  if (record === undefined) return null;
  const stagger = staggerOf(tile);
  if (timeBetween(record, clock) < GRACE_MS + stagger) return null;
  const growthMs = wilds.growthMs - record.growthMs - stagger;
  return (
    WILD_STAGES.findLast((stage) => growthMs >= stage.growthMs && canHost(tile, stage.prop)) ?? null
  );
};
