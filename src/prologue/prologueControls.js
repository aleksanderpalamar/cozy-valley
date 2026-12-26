const ADVANCE_KEYS = Object.freeze(['Space', 'Enter', 'ArrowRight']);
const PAUSE_KEY = 'KeyP';
const SOUND_KEY = 'KeyM';
const SKIP_KEY = 'Escape';
const CONTROL = 'button, input';

export const bindPrologueControls = (page, { director, settings }) => {
  const stage = page.document.querySelector('#prologue');
  const find = (id) => stage.querySelector(`#prologue-${id}`);

  const actionOf = (code) => {
    if (ADVANCE_KEYS.includes(code)) return director.advance;
    if (code === PAUSE_KEY) return director.togglePause;
    if (code === SOUND_KEY) return settings.toggleMuted;
    return code === SKIP_KEY ? director.skip : null;
  };

  const isForControl = ({ target, code }) =>
    ADVANCE_KEYS.includes(code) && target.closest?.(CONTROL) !== null;

  page.addEventListener('keydown', (event) => {
    if (!director.isPlaying || event.repeat || isForControl(event)) return;
    const action = actionOf(event.code);
    if (action === null) return;
    event.preventDefault();
    action();
  });
  stage.addEventListener('click', ({ target }) => {
    if (target.closest(CONTROL) === null) director.advance();
  });
  find('next').addEventListener('click', director.advance);
  find('pause').addEventListener('click', director.togglePause);
  find('skip').addEventListener('click', director.skip);
};
