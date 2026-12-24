import { createElement } from './elements.js';
import { createOptionList } from './optionList.js';

const HINT = 'W/S ou setas: escolher · E ou Enter: confirmar · Esc: sair';

const createPortrait = (spriteRow) => {
  const portrait = createElement('span', 'panel-portrait');
  portrait.style.setProperty('--row', String(spriteRow));
  return portrait;
};

const createSpeech = ({ speaker, text, isError }) => {
  const heading = createElement('h2', 'panel-name', speaker.name);
  heading.append(createElement('small', 'panel-role', speaker.role));
  const speech = createElement('p', 'panel-text', text);
  speech.dataset.error = String(isError);
  speech.setAttribute('aria-live', 'polite');
  const body = createElement('div', 'panel-speech');
  body.append(heading, speech);
  return body;
};

export const createPanel = (container) => {
  let choose = () => {};

  return {
    onChoose(listener) {
      choose = listener;
    },
    render(panel) {
      if (!container) return;
      container.hidden = panel === null;
      if (panel === null) return;
      container.replaceChildren(
        ...(panel.speaker.spriteRow === undefined
          ? []
          : [createPortrait(panel.speaker.spriteRow)]),
        createSpeech(panel),
        createOptionList(panel, (index) => choose(index)),
        createElement('p', 'panel-hint', HINT),
      );
      if (panel.selected > 0) {
        container.querySelector('[aria-pressed="true"]')?.scrollIntoView({ block: 'nearest' });
      }
    },
  };
};
