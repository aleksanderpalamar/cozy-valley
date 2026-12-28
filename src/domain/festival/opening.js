import { RegionId } from '../regionIds.js';
import { hasVisited } from './editions.js';
import { openFestival } from './festivalClock.js';
import { FESTIVALS } from './festivals.js';
import { venueOf } from './festivalVenue.js';
import { findGuestSpots } from './openingGuests.js';
import { OPENING_LINES } from './openingLines.js';

const GLANCE_MS = 1_800;
const LETTER_MS = 45;

const view = (column, row) => Object.freeze({ column, row });

const VIEWS = Object.freeze({
  [RegionId.VILLAGE]: Object.freeze([view(23, 29), view(39, 27)]),
  [RegionId.BEACH]: Object.freeze([view(39, 34), view(35, 27)]),
  [RegionId.CANTINA]: Object.freeze([view(13, 15), view(22, 15)]),
});

const distanceTo = (place) => (other) => Math.hypot(place.column - other.column, place.row - other.row);

const planPan = (regionId, { column, row }) => {
  const end = view(column, row);
  const distance = distanceTo(end);
  const [first, second] = VIEWS[regionId];
  return { from: distance(first) > distance(second) ? first : second, to: end };
};

export const describeOpening = (state) => {
  const current = openFestival(state);
  if (current === null || hasVisited(state, current)) return null;
  const { festivalId } = current;
  const { regionId, isSheltered } = venueOf(state, current);
  const { hostId, outdoors, indoors } = OPENING_LINES[festivalId];
  return {
    festivalId,
    regionId,
    isSheltered,
    title: FESTIVALS[festivalId].name,
    lines: isSheltered ? indoors : outdoors,
    camera: planPan(regionId, findGuestSpots(state)[hostId]),
  };
};

export const createOpeningTimeline = ({ lines }) => [
  { lineMs: lines.map(({ text }) => GLANCE_MS + LETTER_MS * text.length) },
];
