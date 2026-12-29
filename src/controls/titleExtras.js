import { createQrCanvas } from '../hud/qrCanvas.js';
import { createSupportScreen } from '../support/supportScreen.js';
import { createValleyIntro } from './valleyIntro.js';

const bindSupport = (button, screen) => {
  button.firstElementChild.after(createQrCanvas(screen.rows, screen.imageLabel));
  button.addEventListener('click', screen.open);
};

export const bindTitleExtras = ({ page, dialog }) => {
  const { document, navigator } = page;
  const copyText = (text) => navigator.clipboard.writeText(text);
  document
    .querySelector('#valley-intro')
    .addEventListener('click', createValleyIntro(dialog).open);
  bindSupport(
    document.querySelector('#title-support'),
    createSupportScreen({ dialog, copyText }),
  );
};
