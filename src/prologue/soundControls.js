import { MAX_VOLUME } from '../audio/musicSettings.js';

export const bindSoundControls = (root, settings) => {
  const button = root.querySelector('#prologue-sound');
  const slider = root.querySelector('#prologue-volume');

  const render = () => {
    button.setAttribute('aria-pressed', String(!settings.isMuted));
    button.textContent = settings.isMuted ? 'Música: não' : 'Música: sim';
    slider.value = String(settings.volume);
  };

  slider.max = String(MAX_VOLUME);
  slider.addEventListener('input', () => settings.setVolume(Number(slider.value)));
  button.addEventListener('click', settings.toggleMuted);
  settings.onChange(render);
  render();
};
