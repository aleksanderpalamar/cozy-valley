import { whatIsKnownBy } from '../domain/acquaintance.js';
import { NPCS } from '../domain/npcs.js';
import { Gender } from '../domain/protagonist/gender.js';
import { describePronouns } from '../domain/protagonist/pronouns.js';

const GENDER_LABELS = Object.freeze({
  [Gender.MAN]: 'homem',
  [Gender.WOMAN]: 'mulher',
  [Gender.NON_BINARY]: 'pessoa não binária',
});

export const describeAcquaintance = (state, npcId) => {
  const { name, pronouns, gender } = whatIsKnownBy(state, npcId);
  const known = [
    name,
    ...(pronouns === null ? [] : [describePronouns(pronouns)]),
    ...(gender === null ? [] : [GENDER_LABELS[gender]]),
  ];
  return `${NPCS[npcId].name} sabe: ${known.join(', ')}.`;
};
