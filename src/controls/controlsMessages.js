import { Notice } from '../saves/saveMessages.js';
import { ControlsMode } from './controlsPreference.js';

export const MenuChoice = Object.freeze({
  CLOSE: 'close',
  SAVE: 'save',
  CONTROLS: 'controls',
  APPEARANCE: 'appearance',
  EFFECTS: 'effects',
  SOUND: 'sound',
  UPDATES: 'updates',
  PROLOGUE: 'prologue',
  TITLE: 'title',
});

const TOUCH_NOTICE =
  'Direcional: andar · botão grande: agir · ou toque direto no que está perto';

const MODE_LABELS = Object.freeze({
  [ControlsMode.AUTO]: 'Automático',
  [ControlsMode.TOUCH]: 'Sempre mostrar',
  [ControlsMode.KEYS]: 'Nunca mostrar',
});

export const adaptNotice = (notice, isTouch) =>
  isTouch && notice === Notice.CONTROLS ? TOUCH_NOTICE : notice;

const DEVICE_OPTIONS = Object.freeze([
  Object.freeze({ choice: MenuChoice.CONTROLS, label: 'Controles' }),
  Object.freeze({ choice: MenuChoice.APPEARANCE, label: 'Aparência' }),
  Object.freeze({ choice: MenuChoice.EFFECTS, label: 'Efeitos visuais' }),
  Object.freeze({ choice: MenuChoice.SOUND, label: 'Som' }),
]);

export const GAME_MENU = Object.freeze({
  title: 'Configurações',
  text: 'O vale espera por você.',
  options: [
    { choice: MenuChoice.CLOSE, label: 'Voltar ao jogo' },
    { choice: MenuChoice.SAVE, label: 'Salvar' },
    ...DEVICE_OPTIONS,
    { choice: MenuChoice.PROLOGUE, label: 'Rever a abertura' },
    { choice: MenuChoice.TITLE, label: 'Menu inicial' },
  ],
});

export const TITLE_SETTINGS = Object.freeze({
  title: 'Configurações',
  text: 'As escolhas valem só para este aparelho.',
  options: [...DEVICE_OPTIONS, { choice: MenuChoice.CLOSE, label: 'Voltar' }],
});

const UPDATES_OPTION = Object.freeze({ choice: MenuChoice.UPDATES, label: 'Atualizações' });

export const withUpdates = ({ options, ...menu }) => {
  const place = options.findIndex(({ choice }) => choice === MenuChoice.SOUND) + 1;
  return { ...menu, options: options.toSpliced(place, 0, UPDATES_OPTION) };
};

export const describeControls = (currentMode) => ({
  title: 'Controles de toque',
  text: 'No automático, eles aparecem em celulares e tablets e quando você toca na tela. A escolha vale só para este aparelho.',
  options: [
    ...Object.entries(MODE_LABELS).map(([mode, label]) => ({
      choice: mode,
      label: mode === currentMode ? `✔ ${label}` : label,
    })),
    { choice: MenuChoice.CLOSE, label: 'Voltar' },
  ],
});
