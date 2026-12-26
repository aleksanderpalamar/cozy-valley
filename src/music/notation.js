import { SEMITONES, toSemitone } from './pitchNames.js';

const REST = 'r';
const TIE = '~';
const DOTTED = 1.5;
const TICKS = Object.freeze({ w: 32, h: 16, q: 8, e: 4, s: 2, t: 1 });
const GROUP = /\(([^()]*)\)\*(\d+)/g;
const NOTE = /^(r|[A-G](?:##|#|b)?\d)([whqest])(\.?)(~?)(?:\*(\d+))?$/;

const toPitch = (name) =>
  name === REST ? null : toSemitone(name.slice(0, -1)) + SEMITONES * (Number(name.at(-1)) + 1);

const expand = (text) => text.replace(GROUP, (_, group, count) => `${group} `.repeat(Number(count)));

const readToken = (token) => {
  const match = NOTE.exec(token);
  if (match === null) throw new Error(`Nota desconhecida: ${token}`);
  const [, name, length, dot, tie, count = '1'] = match;
  const ticks = TICKS[length] * (dot === '' ? 1 : DOTTED);
  const note = { pitch: toPitch(name), ticks, isTied: tie === TIE };
  return Array.from({ length: Number(count) }, () => note);
};

export const readBars = (text) =>
  text.split('|').map((bar) => {
    const notes = expand(bar).trim().split(/\s+/).flatMap(readToken);
    return { notes, ticks: notes.reduce((sum, { ticks }) => sum + ticks, 0) };
  });

export const readLine = (text) => {
  const notes = [];
  let at = 0;
  let isHeld = false;
  readBars(text)
    .flatMap((bar) => bar.notes)
    .forEach(({ pitch, ticks, isTied }) => {
      if (isHeld) notes.at(-1).ticks += ticks;
      else if (pitch !== null) notes.push({ at, pitch, ticks });
      isHeld = isTied;
      at += ticks;
    });
  return { notes, ticks: at };
};
