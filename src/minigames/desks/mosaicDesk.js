import { MOSAIC_COLUMNS, MOSAIC_ROUNDS, mosaic } from '../../domain/minigames/mosaic.js';
import { SoundCue } from '../../domain/soundscape/soundCues.js';
import { createMosaicBoard } from '../art/mosaicBoard.js';
import { SHELL_NAMES } from '../art/pieceShapes.js';
import { createFillDesk } from './fillDesk.js';

const HINTS = Object.freeze([
  () => 'Imagine a areia dobrada na linha do meio, como uma folha de papel. Cada concha encosta na irmã do outro lado.',
  () => 'Conte quantos passos este lugar está da linha do meio. A irmã está na mesma fileira, com os mesmos passos para o outro lado.',
  (play) => `Do outro lado deste lugar mora esta: ${SHELL_NAMES[mosaic.answersOf(play.variant)[play.cursor]]}.`,
]);

const describeSide = (play) => {
  const cell = mosaic.blanksOf(play)[play.cursor];
  const steps = (cell % MOSAIC_COLUMNS) - Math.floor(MOSAIC_COLUMNS / 2);
  return `Fileira ${Math.floor(cell / MOSAIC_COLUMNS) + 1}, a ${steps} ${steps === 1 ? 'passo' : 'passos'} da linha do meio.`;
};

const desk = createFillDesk({
  game: mosaic,
  title: 'Mosaico na areia',
  instructions:
    'Metade do desenho já está pronta. A outra metade é o espelho dela: o que está de um lado da linha se repete do outro.\n\nAs conchas são emprestadas da praia e voltam para a areia no fim da festa.',
  pieceNames: SHELL_NAMES,
  words: {
    gap: 'concha',
    gaps: 'conchas',
    almost: 'O desenho já aparece! Uma parte ainda não encontra a irmã do outro lado.',
    blessing: 'mosaico torto também é da maré.',
  },
  cue: SoundCue.STEP_SAND,
  createBoard: createMosaicBoard,
  hint: (play, given) => HINTS[Math.min(given, HINTS.length - 1)](play),
  conclude: ({ variant }, { isRight }) =>
    isRight
      ? `${MOSAIC_ROUNDS[variant].name}! Os dois lados se olham e se reconhecem. Pingo contou as conchas em voz alta e sorriu no fim.\n\nÀ noite a maré leva o desenho, e as conchas voltam para a praia. Foi feito para isso.`
      : `${MOSAIC_ROUNDS[variant].name}, com um lado mais sonhador que o outro. Pingo ajeitou umas conchas, desistiu de ajeitar outras e disse que assim o mar entende melhor.`,
});

export const mosaicDesk = Object.freeze({ ...desk, describePlace: describeSide });
