import { Direction } from '../../domain/direction.js';
import { DanceStep } from '../../people/dancers.js';

export const Figure = Object.freeze({ TURN: 'turn', CENTER: 'center', CLAP: 'clap' });

export const FIGURE_BEATS = 8;
export const BEAT_MS = 600;

const FIGURES = Object.freeze([Figure.TURN, Figure.CENTER, Figure.TURN, Figure.CLAP]);
const FULL_TURN = 2 * Math.PI;
const TURN_PER_BEAT = FULL_TURN / 48;
const RADIUS = Object.freeze({ x: 62, y: 25 });
const CLOSEST = 0.68;
const FACING_BIAS = 1.4;

export const figureAt = (beat) => FIGURES[Math.floor(beat / FIGURE_BEATS) % FIGURES.length];

const countTurnedBeats = (beat) => {
  const figures = Math.floor(beat / FIGURE_BEATS);
  const turned = Array.from({ length: figures % FIGURES.length }, (_, index) => FIGURES[index]);
  const perCycle = FIGURES.filter((figure) => figure === Figure.TURN).length;
  const past = Math.floor(figures / FIGURES.length) * perCycle + turned.filter((figure) => figure === Figure.TURN).length;
  return past * FIGURE_BEATS + (figureAt(beat) === Figure.TURN ? beat % FIGURE_BEATS : 0);
};

const closenessAt = (beat) => {
  if (figureAt(beat) !== Figure.CENTER) return 1;
  const progress = (beat % FIGURE_BEATS) / FIGURE_BEATS;
  return 1 - (1 - CLOSEST) * Math.sin(progress * Math.PI);
};

const faceCenter = (x, y) => {
  if (Math.abs(x) > Math.abs(y) * FACING_BIAS) return x < 0 ? Direction.RIGHT : Direction.LEFT;
  return y < 0 ? Direction.DOWN : Direction.UP;
};

const stepAt = (beat, index) => {
  const half = Math.floor(beat * 2);
  if (figureAt(beat) === Figure.CLAP) return half % 2 === 0 ? DanceStep.CHEER : DanceStep.REST;
  return (half + index) % 2 === 0 ? DanceStep.LEFT : DanceStep.RIGHT;
};

const hopAt = (beat, index) => ((Math.floor(beat * 2) + index) % 2 === 0 ? 1 : 0);

export const placeDancers = (count, beat) =>
  Array.from({ length: count }, (_, index) => {
    const angle = (index / count) * FULL_TURN + countTurnedBeats(beat) * TURN_PER_BEAT + Math.PI / 2;
    const [x, y] = [Math.cos(angle), Math.sin(angle)];
    const closeness = closenessAt(beat);
    return {
      index,
      x: Math.round(x * RADIUS.x * closeness),
      y: Math.round(y * RADIUS.y * closeness),
      facing: faceCenter(x * RADIUS.x, y * RADIUS.y),
      step: stepAt(beat, index),
      hop: hopAt(beat, index),
    };
  });

const SPIN = Object.freeze([Direction.DOWN, Direction.LEFT, Direction.UP, Direction.RIGHT]);

export const placeSolo = (beat) => ({
  facing: SPIN[Math.floor(beat / 2) % SPIN.length],
  step: stepAt(beat, 0),
  hop: hopAt(beat, 0),
});
