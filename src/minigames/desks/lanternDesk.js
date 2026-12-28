import { LANTERNS_PER_LINE, LANTERN_ROUNDS, lanterns } from '../../domain/minigames/lanterns.js';
import { SoundCue } from '../../domain/soundscape/soundCues.js';
import { createLanternBoard } from '../art/lanternBoard.js';
import { LANTERN_NAMES } from '../art/pieceShapes.js';
import { createFillDesk } from './fillDesk.js';

const lineOf = (play) => Math.floor(lanterns.blanksOf(play)[play.cursor] / LANTERNS_PER_LINE);

const readLine = (play) => LANTERN_ROUNDS[play.variant].lines[lineOf(play)];

const HINTS = Object.freeze([
  (play) => readLine(play).clue,
  (play) => readLine(play).hint,
  (play) => `Para este lugar, a fila pede: ${LANTERN_NAMES[lanterns.answersOf(play.variant)[play.cursor]]}.`,
]);

const desk = createFillDesk({
  game: lanterns,
  title: 'Fileiras de lanternas',
  instructions:
    'Cada fileira tem um jeito de se repetir. Olhe as lanternas que já estão penduradas, descubra o costume da fila e complete os lugares vazios.\n\nCada cor tem também um formato: redonda, losango, comprida e sino.',
  pieceNames: LANTERN_NAMES,
  words: {
    gap: 'lanterna',
    gaps: 'lanternas',
    almost: 'Está quase tudo aceso. Uma lanterna ainda sai do costume da fila.',
    blessing: 'fila diferente também ilumina.',
  },
  cue: SoundCue.CUP,
  createBoard: createLanternBoard,
  hint: (play, given) => HINTS[Math.min(given, HINTS.length - 1)](play),
  conclude: (_play, { isRight }) =>
    isRight
      ? 'As três fileiras acenderam, uma depois da outra. Jasmim andou da primeira à última lanterna dizendo as cores baixinho, como quem canta.'
      : 'As fileiras acenderam. Jasmim pendurou as que faltavam e deixou as suas onde estavam: “Todo costume começou com alguém fazendo diferente.”',
});

export const lanternDesk = Object.freeze({
  ...desk,
  describePlace: (play) =>
    `Fileira ${lineOf(play) + 1}, lugar ${(lanterns.blanksOf(play)[play.cursor] % LANTERNS_PER_LINE) + 1}.`,
});
