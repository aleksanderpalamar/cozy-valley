import { createTimeline, measureShot } from '../domain/prologue/pacing.js';
import { Phase, advance, skip, startPlayback, tick } from '../domain/prologue/playback.js';
import { completePrologue } from '../domain/prologue/prologueStatus.js';
import { SHOTS } from '../domain/prologue/script.js';
import { composeLine } from '../domain/protagonist/composeLine.js';
import { narratorVoice } from '../domain/protagonist/voice.js';

const NO_CAPTION = '';

export const createDirector = ({ store, view, soundtrack }) => {
  const timeline = createTimeline(SHOTS);
  const listeners = new Set();
  let playback = null;
  let isPaused = false;

  const captionOf = ({ shot, line, phase }) =>
    phase === Phase.TELLING
      ? composeLine(SHOTS[shot].lines[line], narratorVoice(store.state.protagonist))
      : NO_CAPTION;

  const setPaused = (next) => {
    if (next === isPaused) return;
    isPaused = next;
    listeners.forEach((listener) => listener(isPaused));
  };

  const present = (next, previous) => {
    if (next.shot !== previous?.shot) {
      const { tone, cue } = SHOTS[next.shot];
      view.showTone(tone);
      if (cue !== SHOTS[previous?.shot]?.cue) soundtrack.play(cue);
    }
    const caption = captionOf(next);
    if (previous === null || caption !== captionOf(previous)) view.showCaption(caption);
  };

  const finish = () => {
    playback = null;
    setPaused(false);
    const { state } = store;
    const completed = completePrologue(state);
    if (completed !== state) store.update(completed);
    soundtrack.stop();
    view.close();
  };

  const moveTo = (next) => {
    if (next.phase === Phase.ENDED) {
      finish();
      return;
    }
    const previous = playback;
    playback = next;
    present(next, previous);
  };

  const pause = () => {
    if (playback === null || isPaused) return;
    setPaused(true);
    view.showPaused(true);
    soundtrack.pause();
  };

  const resume = () => {
    setPaused(false);
    view.showPaused(false);
    soundtrack.resume();
  };

  return {
    get isPlaying() {
      return playback !== null;
    },
    get isPaused() {
      return isPaused;
    },
    get playback() {
      return playback;
    },
    get shotMs() {
      return measureShot(timeline[playback.shot]);
    },
    begin() {
      view.open();
      playback = null;
      moveTo(startPlayback());
    },
    tick(elapsedMs) {
      if (playback !== null && !isPaused) moveTo(tick(timeline, playback, elapsedMs));
    },
    advance() {
      if (playback !== null && !isPaused) moveTo(advance(timeline, playback));
    },
    skip() {
      if (playback !== null) moveTo(skip(playback));
    },
    pause,
    togglePause: () => (isPaused ? resume() : pause()),
    onPause(listener) {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },
  };
};
