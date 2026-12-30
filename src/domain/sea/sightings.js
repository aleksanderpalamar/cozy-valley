import { SpeciesId } from './speciesIds.js';

export const isSighted = ({ sea }, speciesId) => sea.sightings.includes(speciesId);

export const observe = (state, speciesId) =>
  isSighted(state, speciesId)
    ? { state, isNew: false }
    : { state: { ...state, sea: { ...state.sea, sightings: [...state.sea.sightings, speciesId] } }, isNew: true };

export const countSightings = ({ sea }) => ({ seen: sea.sightings.length, total: Object.keys(SpeciesId).length });
