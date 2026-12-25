import {
  Reputation,
  countVirtues,
  resolveCharisma,
  resolveKarma,
  resolveReputation,
} from '../domain/bondLevels.js';
import { NPCS } from '../domain/npcs.js';

const FULL = '♥';
const EMPTY = '♡';

export const describeHearts = (state, npcId) => {
  const { hearts } = resolveReputation(state, npcId);
  return FULL.repeat(hearts) + EMPTY.repeat(Reputation.DEAR.hearts - hearts);
};

export const describeBond = (state, npcId) =>
  `${describeHearts(state, npcId)} ${resolveReputation(state, npcId).title} · ${resolveKarma(state, npcId)}`;

export const describeCharisma = (state) => {
  const { empathy, respect, love, forgiveness } = countVirtues(state);
  return `Carisma: ${resolveCharisma(state).title}. Escutar: ${empathy} · Pedir licença: ${respect} · Ficar: ${love} · Voltar: ${forgiveness}`;
};

export const describeBondChange = (previous, state, npcId) => {
  const charisma = resolveCharisma(state);
  if (charisma !== resolveCharisma(previous)) return `Seu carisma cresceu: ${charisma.title}`;
  const reputation = resolveReputation(state, npcId);
  if (reputation === resolveReputation(previous, npcId)) return null;
  return `${NPCS[npcId].name} ${describeHearts(state, npcId)} ${reputation.title}`;
};
