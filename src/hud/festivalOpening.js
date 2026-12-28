import { NPCS } from '../domain/npcs.js';
import { createVillagerPortrait } from '../people/peopleCanvas.js';
import { createButton, createElement } from './elements.js';
import { onTap } from './press.js';

const createSpeech = (speakerId, text) => {
  const speech = createElement('div', 'opening-speech');
  speech.append(
    createElement('strong', 'opening-name', NPCS[speakerId].name),
    createElement('p', 'opening-line', text),
  );
  return [createVillagerPortrait(speakerId, 'opening-portrait'), speech];
};

const createCaption = ({ speakerId, text }) =>
  speakerId === null
    ? [createElement('p', 'opening-line opening-narration', text)]
    : createSpeech(speakerId, text);

export const createFestivalOpening = (container) => {
  const { body } = container.ownerDocument;
  const title = createElement('h2', 'opening-title');
  const caption = createElement('div', 'opening-caption');
  caption.setAttribute('aria-live', 'polite');
  let handlers = null;

  const skip = createButton('opening-button', () => handlers.onSkip());
  skip.textContent = 'Pular';
  skip.setAttribute('aria-label', 'Pular a abertura da festa');
  const stage = createElement('div', 'opening-stage');
  stage.append(title, caption);
  onTap(stage, () => handlers.onAdvance());
  container.append(stage, skip);

  const showTitle = (text) => {
    title.textContent = text ?? '';
    title.hidden = text === null;
  };
  const hush = () => {
    showTitle(null);
    caption.replaceChildren();
  };

  const setOpen = (isOpen) => {
    container.hidden = !isOpen;
    body.dataset.opening = String(isOpen);
    hush();
  };

  return {
    get isOpen() {
      return !container.hidden;
    },
    bind(next) {
      handlers = next;
    },
    open: () => setOpen(true),
    close: () => setOpen(false),
    hush,
    show({ title: text, line }) {
      showTitle(text);
      caption.replaceChildren(...(line === null ? [] : createCaption(line)));
    },
  };
};
