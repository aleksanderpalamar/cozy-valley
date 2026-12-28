import { MAX_NAME_LENGTH, NameProblem } from '../domain/protagonist/name.js';
import { SaveChoice, option } from '../saves/saveMessages.js';
import { slotNumber } from '../saves/slots.js';

export const NAME_PROBLEMS = Object.freeze({
  [NameProblem.EMPTY]: 'Escreva um nome para começar.',
  [NameProblem.TOO_LONG]: `Use até ${MAX_NAME_LENGTH} letras.`,
  [NameProblem.SYMBOLS]: 'Use só letras, números, espaço, hífen, ponto e apóstrofo.',
});

const describePlace = (slotId, isOccupied) => {
  if (slotId === null) return 'Esta partida não será salva.';
  const slot = `Slot ${slotNumber(slotId)}`;
  return isOccupied
    ? `O ${slot} já tem uma partida, que só será trocada se você confirmar depois.`
    : `A partida vai morar no ${slot}.`;
};

export const describeCreation = (draft, { slotId = null, isOccupied = false } = {}) => ({
  title: 'Sua personagem',
  text: `Escolha o nome, a aparência e os acessórios. ${describePlace(slotId, isOccupied)}`,
  draft,
  back: option(SaveChoice.CLOSE, 'Voltar'),
  start: option(SaveChoice.START, 'Começar'),
});

export const describeRevision = (draft) => ({
  title: 'Sua personagem',
  text: 'O progresso continua como está. Os moradores que já conheciam você passam a usar o nome novo.',
  draft,
  back: option(SaveChoice.CLOSE, 'Voltar'),
  start: option(SaveChoice.START, 'Guardar'),
});
