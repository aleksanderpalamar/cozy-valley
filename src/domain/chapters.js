import { isMet } from './conditions.js';
import { CHAPTERS } from './lore/chapters.js';
import { hasHeard, isDecided } from './story.js';

export const listChapters = (npcId) =>
  Object.values(CHAPTERS).filter((chapter) => chapter.npcId === npcId);

const hasToldToday = (state, chapters) =>
  chapters.some(({ id, isAside }) => !isAside && state.story.heard[id] === state.clock.day);

export const findNextChapter = (state, npcId, scene) => {
  const chapters = listChapters(npcId);
  const unheard = chapters.filter(({ id }) => !hasHeard(state, id));
  const isReady = (chapter) => isMet(state, chapter.when, scene);
  const aside = unheard.find((chapter) => chapter.isAside && isReady(chapter));
  if (aside) return aside;
  const next = unheard.find(({ isAside }) => !isAside);
  if (!next || hasToldToday(state, chapters)) return null;
  return isReady(next) ? next : null;
};

export const findPendingChapter = (state, npcId) =>
  listChapters(npcId).find(
    ({ id, choiceId }) => choiceId !== null && hasHeard(state, id) && !isDecided(state, choiceId),
  ) ?? null;
