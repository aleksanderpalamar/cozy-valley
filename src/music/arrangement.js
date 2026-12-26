import { readChord } from './chords.js';
import { Timbre } from './figures.js';
import { readBars, readLine } from './notation.js';
import { SEMITONES } from './pitchNames.js';

export const Channel = Object.freeze({
  LEAD: 'lead',
  HARMONY: 'harmony',
  BASS: 'bass',
  DRUMS: 'drums',
});

export const Pass = Object.freeze({ FULL: 'full', GENTLE: 'gentle' });

const STEP_TICKS = 2;
const SILENT_STEP = '.';
const CHORD_FLOOR = 55;
const GENTLE_LEVEL = 0.75;

const sing = (channel, line, { timbre = Timbre.BRIGHT, level }) =>
  line === undefined
    ? []
    : readLine(line).notes.map((note) => ({ ...note, channel, timbre, level }));

const chordsOf = (chords, barTicks) =>
  chords.split('|').flatMap((bar, index) => {
    const symbols = bar.trim().split(/\s+/);
    const ticks = barTicks / symbols.length;
    return symbols.map((symbol, position) => ({
      at: index * barTicks + position * ticks,
      ticks,
      tones: readChord(symbol, CHORD_FLOOR),
    }));
  });

const toneAt = (tones, degree) =>
  tones[degree % tones.length] + SEMITONES * Math.floor(degree / tones.length);

const stepsOf = (ticks) => Array.from({ length: ticks / STEP_TICKS }, (_, step) => step);

const strum = ({ chords = '', figure = '', level }, barTicks) => {
  if (chords === '' || figure === '') return [];
  return chordsOf(chords, barTicks).flatMap(({ at, ticks, tones }) =>
    stepsOf(ticks).flatMap((step) => {
      const degree = figure[(((at % barTicks) / STEP_TICKS) + step) % figure.length];
      if (degree === SILENT_STEP) return [];
      return [
        {
          at: at + step * STEP_TICKS,
          pitch: toneAt(tones, Number(degree)),
          ticks: STEP_TICKS,
          channel: Channel.HARMONY,
          timbre: Timbre.THIN,
          level,
        },
      ];
    }),
  );
};

const drum = ({ beat = '', level }, sectionTicks) => {
  if (beat === '') return [];
  return stepsOf(sectionTicks).flatMap((step) => {
    const hit = beat[step % beat.length];
    if (hit === SILENT_STEP) return [];
    return [{ at: step * STEP_TICKS, pitch: hit, ticks: STEP_TICKS, channel: Channel.DRUMS, level }];
  });
};

const soften = (section) => ({
  ...section,
  beat: '',
  timbre: Timbre.HOLLOW,
  level: section.level * GENTLE_LEVEL,
});

const arrangeSection = (source, pass, barTicks) => {
  const written = { level: 1, ...source };
  const section = pass === Pass.GENTLE ? soften(written) : written;
  const { level } = section;
  const ticks = readBars(section.melody).length * barTicks;
  const notes = [
    ...sing(Channel.LEAD, section.melody, section),
    ...sing(Channel.HARMONY, section.counter, { timbre: Timbre.THIN, level }),
    ...strum(section, barTicks),
    ...sing(Channel.BASS, section.bass, { level }),
    ...drum(section, ticks),
  ];
  return { notes, ticks };
};

export const arrange = ({ beatsPerMinute, barTicks, form, sections }, { passes, level }) => {
  const parts = passes.flatMap((pass) =>
    form.map((name) => arrangeSection(sections[name], pass, barTicks)),
  );
  let start = 0;
  const notes = parts.flatMap((part) => {
    const placed = part.notes.map((note) =>
      Object.freeze({ ...note, at: note.at + start, level: note.level * level }),
    );
    start += part.ticks;
    return placed;
  });
  return Object.freeze({
    secondsPerTick: 60 / beatsPerMinute / 8,
    ticks: start,
    notes: Object.freeze(notes.toSorted((first, second) => first.at - second.at)),
  });
};
