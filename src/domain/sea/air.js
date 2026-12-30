import { Practice } from '../library/libraryIds.js';
import { checkPractice } from '../library/learning.js';
import { GAME_MINUTE } from '../time/timeConfig.js';
import { ItemId } from '../items.js';
import { hasGear } from './gear.js';
import { isSubmerged } from './seaPlaces.js';
import { AirSource, FULL_AIR } from './seaState.js';

const LASTS = Object.freeze({
  [AirSource.BREATH]: 55 * GAME_MINUTE,
  [AirSource.TANK]: 300 * GAME_MINUTE,
});
const CATCH_BREATH = 5 * GAME_MINUTE;

export const AirLevel = Object.freeze({ GOOD: 'good', HALF: 'half', LOW: 'low', LAST: 'last', NONE: 'none' });

const LEVELS = Object.freeze([
  Object.freeze({ level: AirLevel.NONE, upTo: 0 }),
  Object.freeze({ level: AirLevel.LAST, upTo: 0.12 }),
  Object.freeze({ level: AirLevel.LOW, upTo: 0.28 }),
  Object.freeze({ level: AirLevel.HALF, upTo: 0.5 }),
]);

export const airLevelOf = (share) => LEVELS.find(({ upTo }) => share <= upTo)?.level ?? AirLevel.GOOD;

const isUnderwater = ({ location }) => location !== null && isSubmerged(location.regionId);

export const readAir = (state) => {
  if (!isUnderwater(state)) return null;
  const { source } = state.sea;
  const share = state.sea[source];
  return { source, share, level: airLevelOf(share) };
};

export const canUseTank = (state) =>
  hasGear(state, ItemId.AIR_TANK) && checkPractice(state, Practice.AIR_TANK).ok;

export const chooseSource = (state) =>
  canUseTank(state) && state.sea.tank > 0 ? AirSource.TANK : AirSource.BREATH;

export const settleSource = (state) =>
  isUnderwater(state) ? { ...state.sea, source: chooseSource(state) } : state.sea;

export const refillTank = (sea) => ({ ...sea, tank: FULL_AIR, breath: FULL_AIR });

const spend = (sea, gameTime) => ({
  ...sea,
  [sea.source]: Math.max(0, sea[sea.source] - gameTime / LASTS[sea.source]),
});

const recover = (sea, gameTime) =>
  sea.breath === FULL_AIR ? sea : { ...sea, breath: Math.min(FULL_AIR, sea.breath + gameTime / CATCH_BREATH) };

export const breathe = (state, gameTime) =>
  isUnderwater(state) ? spend(state.sea, gameTime) : recover(state.sea, gameTime);

export const isOutOfAir = (state) => readAir(state)?.level === AirLevel.NONE;
