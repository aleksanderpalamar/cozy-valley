import { createQrCanvas } from '../hud/qrCanvas.js';
import { createSupportScreen } from '../support/supportScreen.js';
import { ABOUT_AUTHOR } from './aboutAuthor.js';
import { createInfoScreen } from './infoScreen.js';
import { VALLEY_INTRO } from './valleyIntro.js';

const bindSupport = (button, screen) => {
  button.firstElementChild.after(createQrCanvas(screen.rows, screen.imageLabel));
  button.addEventListener('click', screen.open);
};

export const bindTitleExtras = ({ page, dialog }) => {
  const { document, navigator } = page;
  const copyText = (text) => navigator.clipboard.writeText(text);
  const bindInfo = (selector, content) =>
    document
      .querySelector(selector)
      .addEventListener('click', createInfoScreen(dialog, content).open);
  bindInfo('#valley-intro', VALLEY_INTRO);
  bindInfo('#about-author', ABOUT_AUTHOR);
  bindSupport(
    document.querySelector('#title-support'),
    createSupportScreen({ dialog, copyText }),
  );
};
