import { findHabits } from '../habits.js';
import { NpcMode, placeNpc } from '../npcDay.js';
import { createRoutine } from '../npcRoutine.js';
import { NpcId } from '../npcs.js';
import { RegionId } from '../regionIds.js';
import { planTrip } from '../routePlanner.js';
import { openFestival } from './festivalClock.js';
import { venueOf } from './festivalVenue.js';
import { FESTIVAL_GATHERINGS } from './gatherings.js';

const STAY_MS = 24_000;
const SHORTEST_WALK = 6;

const spot = (column, row) => Object.freeze({ column, row });

export const ENTRANCES = Object.freeze({
  [RegionId.VILLAGE]: Object.freeze([spot(14, 25), spot(33, 39), spot(51, 25)]),
  [RegionId.BEACH]: Object.freeze([spot(23, 27), spot(37, 21), spot(47, 31)]),
  [RegionId.CANTINA]: Object.freeze([spot(17, 19)]),
});

const isInvited = ({ festivalId, venue, npcId }) => (gathering) =>
  gathering.npcId === npcId &&
  gathering.when.festival.id === festivalId &&
  gathering.when.sheltered === venue.isSheltered &&
  gathering.stops[0].regionId === venue.regionId;

const findSpot = (state, invitation) => {
  const invited = FESTIVAL_GATHERINGS.filter(isInvited(invitation));
  const { blockIndex } = readNpc(state, invitation.npcId);
  const current = findHabits(state).find(
    (habit) => invited.includes(habit) && habit.blockIndex === blockIndex,
  );
  return (current ?? invited[0])?.stops[0] ?? null;
};

const readNpc = (state, npcId) =>
  state.routines[npcId]
    ? { npcId, ...state.routines[npcId] }
    : placeNpc(npcId, state.clock, findHabits(state));

const isAttending = (npc, state, { regionId }) =>
  npc.mode === NpcMode.SETTLED &&
  npc.regionId === regionId &&
  findHabits(state).some(
    (habit) =>
      FESTIVAL_GATHERINGS.includes(habit) &&
      habit.npcId === npc.npcId &&
      habit.blockIndex === npc.blockIndex,
  );

const planArrival = (goal, order, isCalm) => {
  const { regionId, column, row, facing } = goal;
  const passing = { regionId, column, row, pauseMs: 0, facing: null, isDelivery: false };
  const staying = { ...passing, pauseMs: STAY_MS, facing };
  if (isCalm) return Object.freeze([staying, passing]);
  const entrances = ENTRANCES[regionId];
  const trip = planTrip({ regionId, ...entrances[order % entrances.length] }, goal);
  return Object.freeze([...trip.slice(-(SHORTEST_WALK + order), -1), staying, passing]);
};

const bring = (npc, route) => ({
  npcId: npc.npcId,
  blockIndex: npc.blockIndex,
  regionId: route[0].regionId,
  mode: NpcMode.COMMUTING,
  route,
  ...createRoutine(route),
});

export const findGuestSpots = (state) => {
  const current = openFestival(state);
  if (current === null) return {};
  const venue = venueOf(state, current);
  const spots = Object.values(NpcId).map((npcId) => [
    npcId,
    findSpot(state, { festivalId: current.festivalId, venue, npcId }),
  ]);
  return Object.fromEntries(spots.filter(([, place]) => place !== null));
};

export const gatherGuests = (state, { isCalm = false } = {}) => {
  const current = openFestival(state);
  if (current === null) return {};
  const venue = venueOf(state, current);
  const arriving = Object.entries(findGuestSpots(state))
    .map(([npcId, place]) => ({ npc: readNpc(state, npcId), place }))
    .filter(({ npc }) => !isAttending(npc, state, venue));
  return Object.fromEntries(
    arriving.map(({ npc, place }, order) => [npc.npcId, bring(npc, planArrival(place, order, isCalm))]),
  );
};
