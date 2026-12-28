import { resolveReputation } from '../bondLevels.js';
import { DANCE_INVITATIONS } from '../lore/festivals/danceInvitations.js';
import { changeEdition, editionOf, recordActivity } from './editions.js';
import { openFestival } from './festivalClock.js';
import { ActivityId, Involvement } from './festivalIds.js';

export const DanceWay = Object.freeze({
  CIRCLE: 'circle',
  ALONE: 'alone',
  PAIR: 'pair',
  WATCH: 'watch',
});

export const inviteToDance = (state, npcId) => {
  const { accepts, declines, from } = DANCE_INVITATIONS[npcId];
  const isWilling = declines === null || resolveReputation(state, npcId).from >= from;
  return { isWilling, text: isWilling ? accepts : declines };
};

export const joinDance = (state, way, partner = null) => {
  const involvement = way === DanceWay.WATCH ? Involvement.WATCHED : Involvement.JOINED;
  const recorded = recordActivity(state, ActivityId.DANCE, involvement);
  const current = openFestival(recorded);
  if (current === null || way !== DanceWay.PAIR || partner === null) return recorded;
  return editionOf(recorded, current).partner === partner
    ? recorded
    : changeEdition(recorded, current, { partner });
};
