import { MAX_NAME_LENGTH, NameProblem } from '../domain/protagonist/name.js';
import { MAX_PRONOUN_LENGTH, PronounProblem } from '../domain/protagonist/pronouns.js';
import { SaveChoice, option } from '../saves/saveMessages.js';
import { slotNumber } from '../saves/slots.js';

export const NAME_PROBLEMS = Object.freeze({
  [NameProblem.EMPTY]: 'Escreva um nome para começar.',
  [NameProblem.TOO_LONG]: `Use até ${MAX_NAME_LENGTH} letras.`,
  [NameProblem.SYMBOLS]: 'Use só letras, números, espaço, hífen, ponto e apóstrofo.',
});

export const PRONOUN_PROBLEMS = Object.freeze({
  [PronounProblem.EMPTY]: 'Escreva o pronome e a posse, como “ile” e “dile”.',
  [PronounProblem.TOO_LONG]: `Use até ${MAX_PRONOUN_LENGTH} letras em cada um.`,
  [PronounProblem.SYMBOLS]: 'Use só letras, sem espaço.',
});

export const PRIVACY_NOTE =
  'Cada morador só sabe o que você contar. Dá para mudar tudo depois.';

const describePlace = (slotId, isOccupied) => {
  if (slotId === null) return 'Esta partida não será salva.';
  const slot = `Slot ${slotNumber(slotId)}`;
  return isOccupied
    ? `O ${slot} já tem uma partida, que só será trocada se você confirmar depois.`
    : `A partida vai morar no ${slot}.`;
};

export const describeCreation = (draft, { slotId = null, isOccupied = false } = {}) => ({
  title: 'Sua personagem',
  text: `Escolha o nome, a aparência, a identidade e os pronomes. ${describePlace(slotId, isOccupied)}`,
  draft,
  back: option(SaveChoice.CLOSE, 'Voltar'),
  start: option(SaveChoice.START, 'Começar'),
});

export const describeRevision = (draft) => ({
  title: 'Sua personagem',
  text: 'O progresso continua como está. Quem já sabia passa a usar a mudança; o que você deixar de informar, os moradores deixam de usar.',
  draft,
  back: option(SaveChoice.CLOSE, 'Voltar'),
  start: option(SaveChoice.START, 'Guardar'),
});
