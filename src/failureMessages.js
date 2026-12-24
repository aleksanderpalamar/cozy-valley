import { FailureReason } from './domain/failureReason.js';

export const FAILURE_MESSAGES = Object.freeze({
  [FailureReason.INVENTORY_FULL]: 'O inventário está cheio.',
  [FailureReason.NOT_ENOUGH_ITEMS]: 'Você não tem mais desse item.',
  [FailureReason.INVALID_QUANTITY]: 'Essa quantidade não é válida.',
  [FailureReason.NOT_FARMLAND]: 'Só dá para cultivar na terra do canteiro.',
  [FailureReason.NOT_TILLED]: 'Prepare a terra com a enxada primeiro.',
  [FailureReason.ALREADY_TILLED]: 'Esta terra já está preparada.',
  [FailureReason.ALREADY_WET]: 'A terra já está molhada.',
  [FailureReason.STILL_GROWING]: 'Já tem uma planta crescendo aqui.',
  [FailureReason.NOT_USABLE]: 'Este item não serve para isso.',
  [FailureReason.NOTHING_SELECTED]: 'Escolha um item do inventário.',
  [FailureReason.NOT_ENOUGH_COINS]: 'Faltam moedas para isso.',
  [FailureReason.NOT_FOR_SALE]: 'Este item não está à venda.',
  [FailureReason.NOT_BOUGHT_HERE]: 'Ninguém compra este item aqui.',
  [FailureReason.QUEST_NOT_AVAILABLE]: 'Esta missão não está disponível.',
  [FailureReason.ALREADY_GATHERED]: 'Já colhi aqui. Daqui a pouco nasce mais.',
  [FailureReason.QUEST_NOT_ACTIVE]: 'Esta missão não está em andamento.',
});
