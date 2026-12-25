import { SCENES, Virtue } from '../domain/lore/scenes.js';
import { NpcId } from '../domain/npcs.js';
import { isCount, isKnown, isRecord } from './schemaChecks.js';

const isAnswer = ([sceneId, virtue]) =>
  Object.hasOwn(SCENES, sceneId) && Object.hasOwn(SCENES[sceneId].answers, virtue);

const isDay = ([npcId, day]) => isKnown(NpcId, npcId) && isCount(day) && day >= 1;

const areMended = (mended, answers) =>
  Array.isArray(mended) &&
  mended.every(
    (sceneId) => Object.hasOwn(answers, sceneId) && answers[sceneId] === Virtue.HASTE,
  ) &&
  new Set(mended).size === mended.length;

export const areBonds = (bonds) =>
  isRecord(bonds) &&
  isRecord(bonds.answers) &&
  Object.entries(bonds.answers).every(isAnswer) &&
  isRecord(bonds.days) &&
  Object.entries(bonds.days).every(isDay) &&
  areMended(bonds.mended, bonds.answers);
