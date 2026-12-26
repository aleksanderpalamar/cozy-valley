import { villagerVoice } from '../acquaintance.js';
import { isMet } from '../conditions.js';
import { HONOR_GREETINGS, HOST_GREETINGS, TABLE_LINES } from '../lore/tableLines.js';
import { NpcId } from '../npcs.js';
import { composeLine } from '../protagonist/composeLine.js';
import { SERVINGS, mealTimeOf } from './mealTimes.js';

export const isHostHere = ({ companions = [] }) => companions.includes(NpcId.AMORA);

const servingCount = ({ clock }) =>
  clock.day * SERVINGS.length +
  Math.max(0, SERVINGS.findIndex(({ mealTime }) => mealTime === mealTimeOf(clock)));

const pickLine = (state, lines, scene) => {
  const fitting = lines.filter(({ when }) => isMet(state, when, scene));
  const { text } = fitting[servingCount(state) % fitting.length];
  return composeLine(text, villagerVoice(state, NpcId.AMORA));
};

export const greetGuest = (state, scene) =>
  pickLine(state, isHostHere(scene) ? HOST_GREETINGS : HONOR_GREETINGS, scene);

const isPersonal = ({ when }) => 'near' in when || 'dishes' in when;

export const describeCompany = (state, scene) => {
  const personal = TABLE_LINES.filter((line) => isPersonal(line) && isMet(state, line.when, scene));
  const isQuietTurn = servingCount(state) % 3 === 0;
  return pickLine(state, personal.length === 0 || isQuietTurn ? TABLE_LINES : personal, scene);
};
