import { CHAPTERS } from '../domain/lore/chapters.js';
import { CHOICES } from '../domain/lore/choices.js';
import { MOMENTS } from '../domain/lore/moments.js';
import { isCount, isRecord } from './schemaChecks.js';

const isHeard = ([chapterId, day]) => Object.hasOwn(CHAPTERS, chapterId) && isCount(day) && day >= 1;

const isChoice = ([choiceId, answerId]) =>
  Object.hasOwn(CHOICES, choiceId) && Object.hasOwn(CHOICES[choiceId].answers, answerId);

const areMoments = (moments) =>
  Array.isArray(moments) &&
  moments.every((momentId) => Object.hasOwn(MOMENTS, momentId)) &&
  new Set(moments).size === moments.length;

export const isStory = (story) =>
  isRecord(story) &&
  isRecord(story.heard) &&
  Object.entries(story.heard).every(isHeard) &&
  isRecord(story.choices) &&
  Object.entries(story.choices).every(isChoice) &&
  areMoments(story.moments);
