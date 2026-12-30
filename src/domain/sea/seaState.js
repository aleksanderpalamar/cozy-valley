export const AirSource = Object.freeze({ BREATH: 'breath', TANK: 'tank' });

export const FULL_AIR = 1;

export const createSea = () => ({
  isAboard: false,
  boat: null,
  source: AirSource.BREATH,
  breath: FULL_AIR,
  tank: FULL_AIR,
  sightings: [],
});
