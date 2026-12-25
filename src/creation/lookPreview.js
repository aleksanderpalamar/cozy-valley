import { Direction } from '../domain/direction.js';
import { HeroineSheet } from '../people/heroineSheets.js';
import { createFrameCanvas } from '../people/peopleCanvas.js';
import { createElement } from '../hud/elements.js';
import { resolvePreviewFrame, turn } from './previewPose.js';

const createStageButton = (text, label, onClick) => {
  const button = createElement('button', 'look-turn', text);
  button.type = 'button';
  if (label !== null) button.setAttribute('aria-label', label);
  button.addEventListener('click', () => onClick(button));
  return button;
};

export const createLookPreview = (draft) => {
  const { canvas, draw } = createFrameCanvas(HeroineSheet.PLAYER, 'look-preview');
  const pose = { facing: Direction.DOWN, isWalking: false };
  let shown = null;
  let startedAt = null;

  const animate = (now) => {
    if (!canvas.isConnected) return;
    startedAt ??= now;
    const frame = resolvePreviewFrame(pose, now - startedAt);
    const { physique, look } = draft;
    const key = `${frame}/${physique}/${Object.values(look)}`;
    if (shown !== key) {
      shown = key;
      draw({ physique, look }, frame);
    }
    requestAnimationFrame(animate);
  };

  const rotate = (step) => () => {
    pose.facing = turn(pose.facing, step);
  };
  const walk = (button) => {
    pose.isWalking = !pose.isWalking;
    startedAt = null;
    button.setAttribute('aria-pressed', String(pose.isWalking));
  };

  canvas.setAttribute('role', 'img');
  canvas.setAttribute('aria-label', 'Prévia da personagem');
  const walkButton = createStageButton('Andar', null, walk);
  walkButton.setAttribute('aria-pressed', 'false');
  const controls = createElement('div', 'look-turns');
  controls.append(
    createStageButton('◀', 'Virar para um lado', rotate(-1)),
    walkButton,
    createStageButton('▶', 'Virar para o outro lado', rotate(1)),
  );
  const stage = createElement('div', 'look-stage');
  stage.append(canvas, controls);
  requestAnimationFrame(animate);
  return stage;
};
