import { MAX_VOLUME } from '../audio/volumeSetting.js';
import { createElement } from './elements.js';

const createSlider = (label, setting) => {
  const slider = createElement('input', 'sound-slider');
  Object.assign(slider, { type: 'range', min: '0', max: String(MAX_VOLUME), step: '1' });
  slider.value = String(setting.volume);
  slider.addEventListener('input', () => setting.setVolume(Number(slider.value)));
  const field = createElement('label', 'sound-field', label);
  field.append(slider);
  return field;
};

const createAction = (label, onClick) => {
  const button = createElement('button', 'dialog-option', label);
  button.type = 'button';
  button.addEventListener('click', onClick);
  return button;
};

const createMusicSwitch = (music, { on, off }) => {
  const button = createAction('', () => {
    music.toggleMuted();
    render();
  });
  const render = () => {
    button.setAttribute('aria-pressed', String(!music.isMuted));
    button.textContent = music.isMuted ? off : on;
  };
  render();
  return button;
};

export const createSoundPanel = ({ settings, labels, credits, back }, choose) => {
  const sliders = createElement('div', 'sound-fields');
  sliders.append(
    ...Object.entries(labels.volumes).map(([name, label]) => createSlider(label, settings[name])),
  );
  const actions = createElement('div', 'dialog-options');
  actions.append(
    createMusicSwitch(settings.music, labels.music),
    createAction(back.label, () => choose(back.choice)),
  );
  const panel = createElement('div', 'sound-panel');
  panel.append(sliders, actions, createElement('small', 'sound-credits', credits));
  return panel;
};
