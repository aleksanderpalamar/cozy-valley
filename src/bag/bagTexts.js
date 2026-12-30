import { ITEM_CATALOG } from '../itemCatalog.js';
import { BagPage } from './bagPage.js';
import { TransferStep } from './bagTransfer.js';

export const PAGE_TEXTS = Object.freeze({
  [BagPage.ITEMS]:
    'Escolha um item e depois o lugar dele. A primeira parte é a barra rápida. Para soltar no chão, arraste para fora da mochila.',
  [BagPage.CRAFT]: 'O que vamos fabricar hoje?',
  [BagPage.BUILD]:
    'Com um martelo na mochila, escolha o que fazer e veja a prévia antes de confirmar. O machado desmonta as construções e devolve o material.',
  [BagPage.CHEST]: 'Escolha uma pilha para guardar no baú ou trazer para a mochila.',
});

export const describeTransfer = ({ step, itemId, moved, left }) => {
  if (step === TransferStep.NONE || left === 0) return PAGE_TEXTS[BagPage.CHEST];
  const { name } = ITEM_CATALOG[itemId];
  return step === TransferStep.STORE
    ? `Você guardou ${moved} de ${name}. O resto não coube no baú.`
    : `Você pegou ${moved} de ${name}. O resto ficou no baú, à sua espera.`;
};
