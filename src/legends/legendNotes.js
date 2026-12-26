import { LEGENDS } from '../domain/legends/catalog.js';
import { knowsLegend, listFoundPages } from '../domain/legends/folklore.js';
import { ACCOUNTS } from '../domain/lore/legends/accounts.js';
import { CLUES } from '../domain/lore/legends/clues.js';
import { EMPTY_COVER_TEXT, LAST_PAGE_TEXT, PAGES } from '../domain/lore/legends/pages.js';
import { TRADITIONS } from '../domain/lore/legends/traditions.js';
import { Stance } from '../domain/lore/stance.js';
import { NPCS } from '../domain/npcs.js';

const STANCES = Object.freeze({
  [Stance.WITNESS]: 'conta que viveu',
  [Stance.BELIEVES]: 'acredita',
  [Stance.DOUBTS]: 'tem dúvidas',
});

export const listKnownLegends = (state) =>
  Object.keys(LEGENDS).filter((legendId) => knowsLegend(state, legendId));

const describeTellers = ({ folklore }, legendId) => {
  const tellers = folklore.accounts
    .map((accountId) => ACCOUNTS[accountId])
    .filter((account) => account.legendId === legendId)
    .map(({ npcId, stance }) => `${NPCS[npcId].name} ${STANCES[stance]}`);
  return tellers.length > 0 ? `Quem contou: ${tellers.join('; ')}.` : 'Ninguém contou ainda.';
};

export const describeLegend = (state, legendId) => {
  const { title, nature } = LEGENDS[legendId];
  const { variants, valley, hint } = TRADITIONS[legendId];
  return [
    `${title} · ${nature}`,
    describeTellers(state, legendId),
    `Onde e quando: ${hint}`,
    `Aqui no vale (invenção deste jogo): ${valley}`,
    ...variants.map(({ text }) => `Na tradição brasileira: ${text}`),
  ];
};

export const listNotebookPages = (state) => {
  const found = listFoundPages(state);
  const total = Object.keys(PAGES).length;
  if (found.length === 0) return [`${EMPTY_COVER_TEXT}\nFolhas achadas: 0 de ${total}.`];
  const texts = found.map((clueId) => `${CLUES[clueId].label}: ${CLUES[clueId].text}`);
  const ending = found.length === total ? LAST_PAGE_TEXT : `Folhas achadas: ${found.length} de ${total}.`;
  return [...texts, ending];
};
