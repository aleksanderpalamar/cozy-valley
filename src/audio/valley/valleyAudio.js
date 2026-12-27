import { SILENT_SOUNDSCAPE } from '../../domain/soundscape/soundscape.js';
import { createAudioEngine } from './audioEngine.js';
import { Mood } from './mood.js';

const Power = Object.freeze({ RUNNING: 'running', CLOSED: 'closed' });

const NOTHING = Object.freeze({
  track: null,
  mood: Mood.SILENT,
  soundscape: SILENT_SOUNDSCAPE,
});

export const createValleyAudio = ({ settings, openContext, timer, openSong }) => {
  let engine = null;
  let scene = NOTHING;
  let isAllowed = false;
  let isVisible = true;
  let isUnavailable = false;
  let isTicking = false;
  let isSwitching = false;

  const setTicking = (next) => {
    if (next === isTicking) return;
    isTicking = next;
    if (next) timer.start(tick);
    else timer.stop();
  };

  const isPlaying = () => scene.mood !== Mood.SILENT;

  const shouldRun = () => isVisible && (isPlaying() || engine.isBusy);

  const switchPower = async () => {
    const { context } = engine;
    const isOn = shouldRun();
    if (isSwitching || (context.state === Power.RUNNING) === isOn) return;
    isSwitching = true;
    try {
      await (isOn ? context.resume() : context.suspend());
      isSwitching = false;
      if (shouldRun() !== isOn) await switchPower();
    } catch {
      isSwitching = false;
    }
  };

  const settle = () => {
    if (engine === null) return;
    setTicking(shouldRun());
    switchPower();
  };

  const tick = () => {
    engine.schedule();
    if (!shouldRun()) settle();
  };

  const openEngine = () => {
    try {
      const context = openContext();
      return context === null ? null : createAudioEngine({ context, settings, openSong });
    } catch {
      return null;
    }
  };

  const forgetClosed = () => {
    if (engine?.context.state !== Power.CLOSED) return;
    setTicking(false);
    engine = null;
  };

  const isAudible = () =>
    engine !== null &&
    isVisible &&
    isPlaying() &&
    engine.context.state === Power.RUNNING;

  const isNeeded = () => isAllowed && !isUnavailable && isPlaying();

  const render = () => {
    forgetClosed();
    if (engine === null && isNeeded()) {
      engine = openEngine();
      isUnavailable = engine === null;
    }
    engine?.render(scene);
    settle();
  };

  settings.onChange(() => engine?.syncLevels());

  return {
    unlock() {
      const wasAllowed = isAllowed;
      isAllowed = true;
      forgetClosed();
      if (wasAllowed && engine !== null) settle();
      else render();
    },
    follow(next) {
      scene = next;
      render();
    },
    setVisible(next) {
      isVisible = next;
      settle();
    },
    play(sound) {
      if (isAudible()) engine.play(sound);
    },
    playNature(sound) {
      if (isAudible()) engine.playNature(sound);
    },
  };
};
