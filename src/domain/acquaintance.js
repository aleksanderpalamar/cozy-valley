import { Gender } from './protagonist/gender.js';
import { isDisclosed } from './protagonist/pronouns.js';
import { isProtagonist } from './protagonist/protagonist.js';
import { createVoice } from './protagonist/voice.js';

export const Topic = Object.freeze({
  PRONOUNS: 'pronouns',
  GENDER: 'gender',
});

const TOPICS = Object.freeze(Object.values(Topic));

const DISCLOSURES = Object.freeze({
  [Topic.PRONOUNS]: ({ pronouns }) => isDisclosed(pronouns),
  [Topic.GENDER]: ({ gender }) => gender !== Gender.UNDISCLOSED,
});

export const createConfidences = () => ({});

export const isTopicDisclosed = (protagonist, topic) =>
  TOPICS.includes(topic) && DISCLOSURES[topic](protagonist);

const hasMet = ({ metNpcs }, npcId) => metNpcs.includes(npcId);

const heardBy = ({ confidences }, npcId) => confidences[npcId] ?? [];

export const listUntold = (state, npcId) => {
  if (!hasMet(state, npcId)) return [];
  const heard = heardBy(state, npcId);
  return TOPICS.filter(
    (topic) => isTopicDisclosed(state.protagonist, topic) && !heard.includes(topic),
  );
};

export const confide = (state, npcId, topic) => {
  if (!listUntold(state, npcId).includes(topic)) return state;
  const heard = [...heardBy(state, npcId), topic];
  return { ...state, confidences: { ...state.confidences, [npcId]: heard } };
};

export const meet = (state, npcId, topics = []) => {
  const met = hasMet(state, npcId) ? state : { ...state, metNpcs: [...state.metNpcs, npcId] };
  return topics.reduce((next, topic) => confide(next, npcId, topic), met);
};

export const whatIsKnownBy = (state, npcId) => {
  const { name, pronouns, gender } = state.protagonist;
  const heard = heardBy(state, npcId);
  return {
    name: hasMet(state, npcId) ? name : null,
    pronouns: heard.includes(Topic.PRONOUNS) ? pronouns : null,
    gender: heard.includes(Topic.GENDER) ? gender : null,
  };
};

export const villagerVoice = (state, npcId) =>
  createVoice({ ...whatIsKnownBy(state, npcId), look: state.protagonist.look });

const keepDisclosed = (confidences, protagonist) =>
  Object.fromEntries(
    Object.entries(confidences)
      .map(([npcId, heard]) => [npcId, heard.filter((topic) => isTopicDisclosed(protagonist, topic))])
      .filter(([, heard]) => heard.length > 0),
  );

export const reviseProtagonist = (state, protagonist) => {
  if (!isProtagonist(protagonist)) return state;
  return {
    ...state,
    protagonist,
    confidences: keepDisclosed(state.confidences, protagonist),
  };
};
