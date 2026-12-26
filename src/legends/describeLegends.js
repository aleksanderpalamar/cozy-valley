import { LEGENDS } from '../domain/legends/catalog.js';
import { ACCOUNTS } from '../domain/lore/legends/accounts.js';
import { CLUES } from '../domain/lore/legends/clues.js';
import { NPCS } from '../domain/npcs.js';

export const describeAccount = (accountId) => {
  const { npcId, legendId } = ACCOUNTS[accountId];
  return `Novo causo: ${LEGENDS[legendId].title}, por ${NPCS[npcId].name}`;
};

export const describeClue = (clueId) => {
  const { isPage, label } = CLUES[clueId];
  return `${isPage ? 'Folha encontrada' : 'Nova pista'}: ${label}`;
};
