import { listChapters } from './chapters.js';
import { countSharedCases, findStrain } from './inquiry/inquiry.js';
import { Virtue, listScenes } from './lore/scenes.js';
import { QuestStatus } from './questIds.js';
import { QUESTS } from './quests.js';
import { hasHeard } from './story.js';

const level = (from, title, details = {}) => Object.freeze({ from, title, ...details });

export const Reputation = Object.freeze({
  ACQUAINTANCE: level(0, 'Rosto conhecido', { hearts: 0 }),
  NEIGHBOR: level(3, 'Boa vizinhança', { hearts: 1 }),
  FRIEND: level(6, 'Amizade', { hearts: 2 }),
  DEAR: level(9, 'Laço de família', { hearts: 3 }),
});

export const Charisma = Object.freeze({
  NEWCOMER: level(0, 'Recém-chegada'),
  COMPANION: level(5, 'Boa companhia'),
  SHOULDER: level(12, 'Ombro amigo'),
  HEART: level(22, 'Coração do vale'),
});

export const Karma = Object.freeze({
  BLANK: 'Página em branco',
  KNOT: 'Um nó para desfazer',
  SEEDS: 'Boas sementes',
  BLOOM: 'Tudo floresceu',
});

const POINTS = Object.freeze({ CHAPTER: 1, QUEST: 2, SCENE: 2, INQUIRY: 2 });

const findLevel = (levels, points) => Object.values(levels).findLast(({ from }) => points >= from);

const isCaredFor = ({ answers, mended }, sceneId) =>
  mended.includes(sceneId) || (sceneId in answers && answers[sceneId] !== Virtue.HASTE);

const countCared = ({ bonds }, npcId) =>
  listScenes(npcId).filter(({ id }) => isCaredFor(bonds, id)).length;

const countCompleted = ({ quests }, npcId) =>
  Object.entries(quests).filter(
    ([questId, status]) => QUESTS[questId].giver === npcId && status === QuestStatus.COMPLETED,
  ).length;

export const measureReputation = (state, npcId) =>
  POINTS.CHAPTER * listChapters(npcId).filter(({ id }) => hasHeard(state, id)).length +
  POINTS.QUEST * countCompleted(state, npcId) +
  POINTS.SCENE * countCared(state, npcId) +
  POINTS.INQUIRY * countSharedCases(state, npcId);

export const resolveReputation = (state, npcId) =>
  findLevel(Reputation, measureReputation(state, npcId));

export const resolveKarma = (state, npcId) => {
  if (findStrain(state, npcId) !== null) return Karma.KNOT;
  const { answers } = state.bonds;
  const scenes = listScenes(npcId);
  const answered = scenes.filter(({ id }) => id in answers).length;
  const cared = countCared(state, npcId);
  if (cared < answered) return Karma.KNOT;
  if (cared === 0) return countSharedCases(state, npcId) > 0 ? Karma.SEEDS : Karma.BLANK;
  return cared === scenes.length ? Karma.BLOOM : Karma.SEEDS;
};

export const countVirtues = ({ bonds }) => {
  const given = Object.values(bonds.answers);
  const count = (virtue) => given.filter((answer) => answer === virtue).length;
  return {
    empathy: count(Virtue.EMPATHY),
    respect: count(Virtue.RESPECT),
    love: count(Virtue.LOVE),
    forgiveness: bonds.mended.length,
  };
};

export const resolveCharisma = (state) => {
  const practiced = Object.values(countVirtues(state)).reduce((total, count) => total + count, 0);
  return findLevel(Charisma, practiced);
};
