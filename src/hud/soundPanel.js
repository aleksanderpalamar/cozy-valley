import { MAX_VOLUME } from '../audio/volumeSetting.js';
import { createElement } from './elements.js';

const showLevel = (slider, { volume }) =>
  slider.style.setProperty('--level', String(volume / MAX_VOLUME));

const createSlider = (label, group) => {
  const slider = createElement('input', 'sound-slider');
  Object.assign(slider, { type: 'range', min: '0', max: String(MAX_VOLUME), step: '1' });
  slider.value = String(group.volume);
  showLevel(slider, group);
  slider.addEventListener('input', () => {
    group.setVolume(Number(slider.value));
    showLevel(slider, group);
  });
  const field = createElement('label', 'sound-label', label);
  field.append(slider);
  return field;
};

const createSwitch = (label, group, { on, off }) => {
  const button = createElement('button', 'sound-switch');
  const render = () => {
    button.setAttribute('aria-pressed', String(!group.isMuted));
    button.textContent = group.isMuted ? off : on;
  };
  button.type = 'button';
  button.setAttribute('aria-label', `Ouvir: ${label}`);
  button.addEventListener('click', () => {
    group.toggleMuted();
    render();
  });
  render();
  return button;
};

const createField = (label, group, labels) => {
  const field = createElement('div', 'sound-field');
  field.append(createSlider(label, group), createSwitch(label, group, labels));
  return field;
};

const createBackButton = ({ choice, label }, choose) => {
  const button = createElement('button', 'dialog-option', label);
  button.type = 'button';
  button.addEventListener('click', () => choose(choice));
  const actions = createElement('div', 'dialog-options');
  actions.append(button);
  return actions;
};

export const createSoundPanel = ({ settings, labels, credits, back }, choose) => {
  const fields = createElement('div', 'sound-fields');
  fields.append(
    ...Object.entries(labels.groups).map(([name, label]) =>
      createField(label, settings[name], labels),
    ),
  );
  const panel = createElement('div', 'sound-panel');
  panel.append(fields, createBackButton(back, choose), createElement('small', 'sound-credits', credits));
  return panel;
};
