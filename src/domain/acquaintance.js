import { isProtagonist } from './protagonist/protagonist.js';
import { createVoice } from './protagonist/voice.js';

const hasMet = ({ metNpcs }, npcId) => metNpcs.includes(npcId);

export const meet = (state, npcId) =>
  hasMet(state, npcId) ? state : { ...state, metNpcs: [...state.metNpcs, npcId] };

export const villagerVoice = (state, npcId) =>
  createVoice({ name: hasMet(state, npcId) ? state.protagonist.name : null });

export const reviseProtagonist = (state, protagonist) =>
  isProtagonist(protagonist) ? { ...state, protagonist } : state;
