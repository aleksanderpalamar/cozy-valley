import { learnFacts } from './exploration.js';
import { CHAPTERS } from './lore/chapters.js';
import { CHOICES } from './lore/choices.js';

export const createStory = () => ({ heard: {}, choices: {}, moments: [] });

const withStory = (state, changes) => ({ ...state, story: { ...state.story, ...changes } });

export const hasHeard = ({ story }, chapterId) => chapterId in story.heard;

export const isDecided = ({ story }, choiceId) => choiceId in story.choices;

export const hearChapter = (state, chapterId) => {
  if (hasHeard(state, chapterId)) return state;
  const heard = { ...state.story.heard, [chapterId]: state.clock.day };
  return learnFacts(withStory(state, { heard }), CHAPTERS[chapterId].facts);
};

export const makeChoice = (state, choiceId, answerId) => {
  const isKnown =
    Object.hasOwn(CHOICES, choiceId) && Object.hasOwn(CHOICES[choiceId].answers, answerId);
  if (!isKnown || isDecided(state, choiceId)) return state;
  return withStory(state, { choices: { ...state.story.choices, [choiceId]: answerId } });
};

export const keepMoment = (state, momentId) =>
  state.story.moments.includes(momentId)
    ? state
    : withStory(state, { moments: [...state.story.moments, momentId] });
