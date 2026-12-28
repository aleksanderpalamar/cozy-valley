import { SoundCue } from '../../domain/soundscape/soundCues.js';
import { MoveKind, REVIEW_DONE, askAgain, count, createTool } from '../moves.js';

const apply = (game) => (play, { kind, pieceId }) => {
  switch (kind) {
    case MoveKind.PLACE:
      return game.place(play, pieceId);
    case MoveKind.CLEAR:
      return game.clear(play);
    default:
      return play;
  }
};

const countEmpty = ({ filled }) => filled.filter((piece) => piece === null).length;

export const createFillDesk = ({ game, pieceNames, words, cue = SoundCue.PLANT, ...desk }) => {
  const reviewGaps = (play) => {
    const empty = countEmpty(play);
    const verb = empty === 1 ? 'falta' : 'faltam';
    return askAgain(`Ainda ${verb} ${count(empty, words.gap, words.gaps)}. Sem pressa: dá para continuar ou deixar assim.`);
  };

  return Object.freeze({
    ...desk,
    game,
    cue,
    checkLabel: 'Conferir',
    finishLabel: 'Deixar assim e concluir',
    listTools: ({ filled, cursor }) => [
      ...game.SYMBOLS.map((pieceId) =>
        createTool(pieceNames[pieceId], MoveKind.PLACE, { pieceId }),
      ),
      createTool('Tirar daqui', MoveKind.CLEAR, { isAvailable: filled[cursor] !== null }),
    ],
    apply: apply(game),
    describePlace: ({ cursor, filled }) => `Lugar ${cursor + 1} de ${filled.length}.`,
    review(play) {
      const mistakes = game.findMistakes(play);
      if (mistakes.length === 0) return game.isFull(play) ? REVIEW_DONE : reviewGaps(play);
      return {
        ...askAgain(`${words.almost} Marquei um lugar para você olhar de novo. Também dá para deixar assim: ${words.blessing}`),
        play: game.select(play, mistakes[0]),
      };
    },
  });
};
