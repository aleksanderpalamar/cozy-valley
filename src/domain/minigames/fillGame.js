import {
  arePieces,
  clearPiece,
  createPieces,
  isFull,
  placePiece,
  selectPiece,
  stepPiece,
} from './pieces.js';
import { isPlayOf, roundOf } from './playChecks.js';

export const createFillGame = ({ rounds, symbols }) => {
  const answersOf = (variant) => rounds[variant].blanks.map((index) => rounds[variant].cells[index]);

  return Object.freeze({
    SYMBOLS: symbols,
    answersOf,
    blanksOf: ({ variant }) => rounds[variant].blanks,
    start(round) {
      const variant = roundOf(rounds, round);
      return { variant, ...createPieces(rounds[variant].blanks.length) };
    },
    cellsOf({ variant, filled }) {
      const { cells, blanks } = rounds[variant];
      return cells.map((symbol, index) => (blanks.includes(index) ? filled[blanks.indexOf(index)] : symbol));
    },
    findMistakes: ({ variant, filled }) =>
      answersOf(variant).flatMap((answer, index) =>
        filled[index] === null || filled[index] === answer ? [] : [index],
      ),
    isPlay: (play) =>
      isPlayOf(play, rounds) && arePieces(play, rounds[play.variant].blanks.length, symbols),
    place: placePiece,
    clear: clearPiece,
    select: selectPiece,
    step: stepPiece,
    isReady: ({ filled }) => filled.some((piece) => piece !== null),
    isFull,
  });
};
