import { Charisma, resolveCharisma } from './bondLevels.js';
import { SCENES, Virtue, listScenes } from './lore/scenes.js';

const FIRST_SCENE_DAY = 2;

export const createBonds = () => ({ answers: {}, days: {}, mended: [] });

const withBonds = (state, changes) => ({ ...state, bonds: { ...state.bonds, ...changes } });

const isAnswered = ({ bonds }, sceneId) => sceneId in bonds.answers;

export const findWound = (state, npcId) => {
  const { answers, mended } = state.bonds;
  return (
    listScenes(npcId).find(
      ({ id }) => answers[id] === Virtue.HASTE && !mended.includes(id),
    ) ?? null
  );
};

const isSameDay = ({ bonds, clock }, npcId) => bonds.days[npcId] === clock.day;

export const findNextScene = (state, npcId) => {
  const { metNpcs, clock } = state;
  if (!metNpcs.includes(npcId) || clock.day < FIRST_SCENE_DAY) return null;
  if (isSameDay(state, npcId) || findWound(state, npcId)) return null;
  return listScenes(npcId).find(({ id }) => !isAnswered(state, id)) ?? null;
};

export const canApologize = (state, npcId) => {
  if (findWound(state, npcId) === null) return false;
  return !isSameDay(state, npcId) || resolveCharisma(state).from >= Charisma.SHOULDER.from;
};

export const answerScene = (state, sceneId, virtue) => {
  const { npcId, answers } = SCENES[sceneId];
  if (isAnswered(state, sceneId) || !Object.hasOwn(answers, virtue)) return state;
  return withBonds(state, {
    answers: { ...state.bonds.answers, [sceneId]: virtue },
    days: { ...state.bonds.days, [npcId]: state.clock.day },
  });
};

export const mendScene = (state, sceneId) => {
  const { npcId } = SCENES[sceneId];
  if (findWound(state, npcId)?.id !== sceneId || !canApologize(state, npcId)) return state;
  return withBonds(state, {
    mended: [...state.bonds.mended, sceneId],
    days: { ...state.bonds.days, [npcId]: state.clock.day },
  });
};
