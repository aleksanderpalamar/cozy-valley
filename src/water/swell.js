import { grain } from '../forest/art/sketch.js';

export const WAVE_CELL = Object.freeze({ width: 54, height: 30 });
export const WAVE_STEPS = 8;

const LIFE = Object.freeze({ shortest: 4.2, extra: 3.4 });
const DRIFT = Object.freeze({ x: 5, y: 9 });
const CALM_SHARE = 0.5;
const ROUGH_SHARE = 0.4;
const BIG_SHARE = 0.35;

export const waveShare = ({ cover = 0, rain = 0 }) => CALM_SHARE + ROUGH_SHARE * Math.min(1, cover * 0.4 + rain);

export const waveAt = (column, row, seconds, share) => {
  const life = LIFE.shortest + grain(column, row, 1) * LIFE.extra;
  const turns = seconds / life + grain(column, row, 2);
  const turn = Math.floor(turns);
  const progress = turns - turn;
  if (grain(column, row, turn + 11) > share) return null;
  return {
    x: Math.round((column + grain(column, row, turn + 23)) * WAVE_CELL.width + (progress - 0.5) * DRIFT.x),
    y: Math.round((row + grain(column, row, turn + 37)) * WAVE_CELL.height + (progress - 0.5) * DRIFT.y),
    step: Math.floor(progress * WAVE_STEPS),
    isBig: grain(column, row, turn + 53) < BIG_SHARE,
  };
};

export const listWaves = ({ left, top, right, bottom }, seconds, share) => {
  const waves = [];
  for (let row = Math.floor(top / WAVE_CELL.height) - 1; row <= bottom / WAVE_CELL.height; row += 1) {
    for (let column = Math.floor(left / WAVE_CELL.width) - 1; column <= right / WAVE_CELL.width; column += 1) {
      const wave = waveAt(column, row, seconds, share);
      if (wave !== null) waves.push(wave);
    }
  }
  return waves;
};
