import { SoundCue, createFootsteps, listSoundCues } from '../../domain/soundscape/soundCues.js';
import { chooseTrack } from '../../domain/soundscape/seasonalTrack.js';
import { hearSurroundings } from '../../domain/soundscape/surroundings.js';
import { Mood } from './mood.js';

const SILENT_SCENE = Object.freeze({
  track: null,
  mood: Mood.SILENT,
  surroundings: Object.freeze({ rain: 0, wind: 0, pulse: 1 }),
});

const describeMoment = ({ clock, location }, mood) =>
  mood === Mood.SILENT
    ? mood
    : [mood, location?.regionId, clock.day, Math.floor(clock.minutes)].join();

const composeScene = (state, mood) =>
  mood === Mood.SILENT
    ? SILENT_SCENE
    : { track: chooseTrack(state), mood, surroundings: hearSurroundings(state) };

export const createSoundDirector = ({ store, audio, readMood }) => {
  const footsteps = createFootsteps();
  let lastMoment = null;

  store.subscribe((state, previous) => {
    if (readMood() === Mood.SILENT) return;
    listSoundCues(state, previous).forEach(audio.play);
    if (footsteps.follow(state, previous)) audio.play(SoundCue.STEP);
  });

  return {
    tick() {
      const mood = readMood();
      const moment = describeMoment(store.state, mood);
      if (moment === lastMoment) return;
      lastMoment = moment;
      audio.follow(composeScene(store.state, mood));
    },
  };
};
