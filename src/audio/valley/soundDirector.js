import { isAtSea } from '../../domain/sea/seaPlaces.js';
import { createCallTimer } from '../../domain/soundscape/callTimer.js';
import { feetOf, stepCueAt, tileOf } from '../../domain/soundscape/footing.js';
import { createStride } from '../../domain/soundscape/footsteps.js';
import { listPassageCues } from '../../domain/soundscape/passages.js';
import { chooseTrack } from '../../domain/soundscape/regionalMusic.js';
import { SoundCue } from '../../domain/soundscape/soundCues.js';
import { SILENT_SOUNDSCAPE, composeSoundscape } from '../../domain/soundscape/soundscape.js';
import { createVillageLife } from '../../domain/soundscape/villageLife.js';
import { isSameMoment, listWorkCues } from '../../domain/soundscape/workCues.js';
import { Mood } from './mood.js';

const CALLS_EVERY_SECONDS = 0.2;
const LONGEST_PAUSE_SECONDS = 1;

const SILENT_SCENE = Object.freeze({
  track: null,
  mood: Mood.SILENT,
  soundscape: SILENT_SOUNDSCAPE,
});

const describePlace = (location) => {
  if (location === null) return null;
  const { column, row } = tileOf(feetOf(location));
  return [location.regionId, location.buildingId, column, row].join();
};

const describeMoment = ({ clock, location }, mood, performed) =>
  mood === Mood.SILENT
    ? mood
    : [mood, performed, describePlace(location), clock.day, Math.floor(clock.minutes)].join();

const composeScene = (state, mood, performed) =>
  mood === Mood.SILENT
    ? SILENT_SCENE
    : { track: performed ?? chooseTrack(state), mood, soundscape: composeSoundscape(state) };

export const createSoundDirector = ({ store, audio, events, readMood, readPerformance = () => null, now, random }) => {
  const stride = createStride();
  const village = createVillageLife();
  const callTimer = createCallTimer(random);
  let scene = SILENT_SCENE;
  let lastMoment = null;
  let calledAt = now();
  let isWorking = false;

  const playAll = (cues) => cues.forEach((cue) => audio.play({ cue }));

  const playStep = (state) => {
    const { location } = state;
    if (!stride.follow(location) || isAtSea(location.regionId)) return;
    audio.play({ cue: stepCueAt(state, location.regionId, feetOf(location)) });
  };

  const playChanges = (state, previous) => {
    const work = listWorkCues(state, previous);
    isWorking = isWorking || work.length > 0;
    playAll([...work, ...listPassageCues(state, previous)]);
    if (state.selectedSlot !== previous.selectedSlot) audio.play({ cue: SoundCue.SELECT });
    village.follow(state, previous).forEach(audio.playNature);
  };

  store.subscribe((state, previous) => {
    const mood = readMood();
    if (mood === Mood.SILENT || mood === Mood.RESTING) return;
    playStep(state);
    if (isSameMoment(state, previous)) playChanges(state, previous);
  });

  events.listen((cue) => {
    if (readMood() !== Mood.SILENT && !isWorking) audio.play({ cue });
  });

  const callNature = () => {
    const seconds = (now() - calledAt) / 1000;
    if (seconds < CALLS_EVERY_SECONDS) return;
    calledAt = now();
    const { location } = store.state;
    if (scene.mood === Mood.SILENT || location === null) return;
    callTimer
      .advance(Math.min(seconds, LONGEST_PAUSE_SECONDS), scene.soundscape.calls, feetOf(location))
      .forEach(audio.playNature);
  };

  return {
    tick() {
      isWorking = false;
      const mood = readMood();
      const performed = readPerformance();
      const moment = describeMoment(store.state, mood, performed);
      if (moment !== lastMoment) {
        lastMoment = moment;
        scene = composeScene(store.state, mood, performed);
        audio.follow(scene);
      }
      callNature();
    },
  };
};
