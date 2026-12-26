import { Cue } from '../domain/prologue/cue.js';

export { Cue };

export const STEPS_PER_BAR = 8;

export const Voice = Object.freeze({ LEAD: 'lead', PAD: 'pad', BASS: 'bass', BEAT: 'beat' });

export const Drum = Object.freeze({ KICK: 'kick', BRUSH: 'brush' });

const Accompaniment = Object.freeze({ PLUCKED: 'plucked', HELD: 'held' });

const PLUCK_STEPS = 2;

const sung = (step, pitch, length) => Object.freeze({ step, pitch, length });

const bar = (chord, melody = []) =>
  Object.freeze({ chord: Object.freeze(chord), melody: Object.freeze(melody) });

const SILENCE = bar([]);

const MOTIF_CALL = Object.freeze([sung(0, 76, 3), sung(3, 74, 1), sung(4, 69, 4)]);
const MOTIF_ANSWER = Object.freeze([sung(0, 71, 3), sung(3, 67, 5)]);

export const GRANDFATHER_MOTIF = Object.freeze([...MOTIF_CALL, ...MOTIF_ANSWER]);

const F_MAJOR_7 = Object.freeze([41, 57, 60, 64]);
const E_MINOR_7 = Object.freeze([40, 55, 59, 62]);
const D_MINOR_7 = Object.freeze([38, 57, 60, 65]);
const G_SIXTH = Object.freeze([43, 55, 59, 64]);
const C_MAJOR_7 = Object.freeze([48, 55, 59, 64]);
const A_MINOR_9 = Object.freeze([45, 60, 64, 71]);

const createCue = ({ beat = [], isLooping = true, ...cue }) =>
  Object.freeze({ ...cue, beat: Object.freeze(beat), isLooping, bars: Object.freeze(cue.bars) });

const hit = (step, drum) => Object.freeze({ step, drum });

export const SCORE = Object.freeze({
  [Cue.MEMORY]: createCue({
    beatsPerMinute: 72,
    accompaniment: Accompaniment.PLUCKED,
    bars: [
      bar(F_MAJOR_7, MOTIF_CALL),
      bar(E_MINOR_7, MOTIF_ANSWER),
      bar(D_MINOR_7, [sung(0, 69, 2), sung(2, 72, 2), sung(4, 76, 4)]),
      bar(G_SIXTH, [sung(0, 74, 6)]),
      bar(F_MAJOR_7, MOTIF_CALL),
      bar(E_MINOR_7, MOTIF_ANSWER),
      bar(D_MINOR_7, [sung(0, 69, 3), sung(3, 67, 1), sung(4, 64, 4)]),
      bar(C_MAJOR_7, [sung(4, 67, 4)]),
    ],
  }),
  [Cue.ABSENCE]: createCue({
    beatsPerMinute: 60,
    accompaniment: Accompaniment.HELD,
    bars: [
      bar(A_MINOR_9, MOTIF_CALL),
      SILENCE,
      bar(F_MAJOR_7, [sung(2, 72, 6)]),
      bar(E_MINOR_7),
      bar(A_MINOR_9, MOTIF_CALL),
      SILENCE,
      bar(D_MINOR_7, [sung(0, 65, 8)]),
      SILENCE,
    ],
  }),
  [Cue.ARRIVAL]: createCue({
    beatsPerMinute: 80,
    accompaniment: Accompaniment.PLUCKED,
    beat: [hit(0, Drum.KICK), hit(2, Drum.BRUSH), hit(5, Drum.KICK), hit(6, Drum.BRUSH)],
    bars: [
      bar(C_MAJOR_7, [sung(0, 67, 2), sung(2, 69, 2), sung(4, 76, 4)]),
      bar([47, 55, 59, 62], [sung(0, 74, 3), sung(3, 71, 1), sung(4, 67, 4)]),
      bar([45, 60, 64, 67], [sung(0, 69, 2), sung(2, 71, 2), sung(4, 72, 2), sung(6, 76, 2)]),
      bar(F_MAJOR_7, [sung(0, 74, 3), sung(3, 72, 5)]),
      bar(F_MAJOR_7, [sung(0, 69, 2), sung(2, 72, 2), sung(4, 76, 3), sung(7, 74, 1)]),
      bar(E_MINOR_7, [sung(0, 71, 4), sung(4, 67, 4)]),
      bar(D_MINOR_7, [sung(0, 65, 2), sung(2, 69, 2), sung(4, 74, 4)]),
      bar([43, 53, 60, 62], [sung(0, 72, 4), sung(4, 71, 4)]),
    ],
  }),
  [Cue.HOME]: createCue({
    beatsPerMinute: 76,
    accompaniment: Accompaniment.PLUCKED,
    isLooping: false,
    bars: [
      bar(F_MAJOR_7, MOTIF_CALL),
      bar(E_MINOR_7, MOTIF_ANSWER),
      bar(D_MINOR_7, [sung(0, 69, 2), sung(2, 72, 2), sung(4, 74, 4)]),
      bar(G_SIXTH, [sung(0, 71, 3), sung(3, 74, 5)]),
      bar([36, 55, 59, 64], [sung(0, 76, 8)]),
    ],
  }),
});

const accompany = ([bass, ...chord], accompaniment, step) => {
  if (bass === undefined) return [];
  const root = { voice: Voice.BASS, pitch: bass, length: STEPS_PER_BAR };
  if (accompaniment === Accompaniment.HELD) {
    const held = chord.map((pitch) => ({ voice: Voice.PAD, pitch, length: STEPS_PER_BAR }));
    return step === 0 ? [root, ...held] : [];
  }
  const plucked = { voice: Voice.PAD, length: STEPS_PER_BAR / 2 };
  if (step === 0) return [root, { ...plucked, pitch: chord[0] }];
  if (step % PLUCK_STEPS !== 0) return [];
  return [{ ...plucked, pitch: chord[(step / PLUCK_STEPS) % chord.length] }];
};

export const secondsPerStep = (cue) => 60 / SCORE[cue].beatsPerMinute / 2;

export const notesAt = (cue, position) => {
  const { bars, beat, accompaniment, isLooping } = SCORE[cue];
  const barIndex = Math.floor(position / STEPS_PER_BAR);
  if (barIndex >= bars.length && !isLooping) return [];
  const { chord, melody } = bars[barIndex % bars.length];
  const step = position % STEPS_PER_BAR;
  return [
    ...accompany(chord, accompaniment, step),
    ...melody
      .filter((note) => note.step === step)
      .map(({ pitch, length }) => ({ voice: Voice.LEAD, pitch, length })),
    ...beat
      .filter((note) => note.step === step)
      .map(({ drum }) => ({ voice: Voice.BEAT, pitch: drum, length: 1 })),
  ];
};
