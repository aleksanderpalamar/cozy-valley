import { createMixer } from './mixer.js';
import { notesAt, secondsPerStep } from './score.js';

const LOOKAHEAD_SECONDS = 0.35;
const FIRST_NOTE_SECONDS = 0.12;
const CROSSFADE_SECONDS = 1.6;
const ENDING_SECONDS = 3;
const RUNNING = 'running';

const openQuietly = (openContext) => {
  try {
    return openContext();
  } catch {
    return null;
  }
};

export const createSoundtrack = ({ settings, openContext, timer }) => {
  let isAllowed = false;
  let isPaused = false;
  let isUnavailable = false;
  let context = null;
  let mixer = null;
  let cue = null;
  let track = null;
  let position = 0;
  let nextAt = 0;

  const scheduleStep = () => {
    const stepSeconds = secondsPerStep(cue);
    notesAt(cue, position).forEach((note) => track.play(note, nextAt, note.length * stepSeconds));
    position += 1;
    nextAt += stepSeconds;
  };

  const schedule = () => {
    if (track === null) return;
    while (nextAt < context.currentTime + LOOKAHEAD_SECONDS) scheduleStep();
  };

  const runTimer = () => {
    timer.stop();
    timer.start(schedule);
  };

  const power = async (action) => {
    try {
      await context[action]();
    } catch {
      isUnavailable = true;
      context = null;
      track = null;
    }
  };

  const open = () => {
    if (context !== null || isUnavailable) return;
    context = openQuietly(openContext);
    isUnavailable = context === null;
    if (isUnavailable) return;
    mixer = createMixer(context, settings.level);
    settings.onChange(mixer.setLevel);
  };

  const startTrack = () => {
    track?.close(CROSSFADE_SECONDS);
    track = mixer.openTrack(CROSSFADE_SECONDS);
    position = 0;
    nextAt = context.currentTime + FIRST_NOTE_SECONDS;
    schedule();
    runTimer();
  };

  const wake = () => {
    if (context.state !== RUNNING && !isPaused) power('resume');
  };

  const sound = () => {
    if (!isAllowed || cue === null) return;
    open();
    if (context === null) return;
    wake();
    if (track === null) startTrack();
  };

  return {
    unlock() {
      isAllowed = true;
      sound();
    },
    play(nextCue) {
      if (nextCue === cue) return;
      const wasPlaying = track !== null;
      cue = nextCue;
      isPaused = false;
      sound();
      if (wasPlaying) startTrack();
    },
    pause() {
      isPaused = true;
      if (context === null) return;
      timer.stop();
      power('suspend');
    },
    resume() {
      isPaused = false;
      if (context === null) return;
      power('resume');
      if (track !== null) runTimer();
    },
    stop() {
      cue = null;
      isPaused = false;
      timer.stop();
      if (track === null) return;
      track.close(ENDING_SECONDS, () => {
        if (cue === null) power('suspend');
      });
      track = null;
      wake();
    },
  };
};
