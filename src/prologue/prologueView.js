import { createElement } from '../hud/elements.js';

const Screen = Object.freeze({ PROLOGUE: 'prologue', GAME: 'game' });
const PAUSE_LABELS = Object.freeze({ paused: 'Continuar', playing: 'Pausar' });

export const createPrologueView = (root) => {
  const { body } = root;
  const stage = root.querySelector('#prologue');
  const caption = stage.querySelector('#prologue-caption');
  const pauseButton = stage.querySelector('#prologue-pause');

  const showPaused = (isPaused) => {
    stage.dataset.paused = String(isPaused);
    pauseButton.textContent = isPaused ? PAUSE_LABELS.paused : PAUSE_LABELS.playing;
  };

  const showCaption = (text) => {
    caption.replaceChildren(...(text === '' ? [] : [createElement('p', 'prologue-line', text)]));
  };

  return {
    open() {
      body.dataset.screen = Screen.PROLOGUE;
      stage.hidden = false;
      showPaused(false);
      showCaption('');
      stage.focus();
    },
    close() {
      body.dataset.screen = Screen.GAME;
      delete body.dataset.tone;
      stage.hidden = true;
      showCaption('');
    },
    showTone(tone) {
      body.dataset.tone = tone;
    },
    showCaption,
    showPaused,
  };
};
