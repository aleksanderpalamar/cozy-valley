import { APP_WINDOW_QUERY, isAppWindow } from './appWindow.js';
import { resolveInstallGuide } from './installGuide.js';
import { INSTALL_GUIDES } from './installMessages.js';
import { InstallOption, createInstallState } from './installState.js';

const watchBrowser = (page, state, display) => {
  page.addEventListener('beforeinstallprompt', (event) => {
    event.preventDefault();
    state.noteOffer(event);
  });
  page.addEventListener('appinstalled', state.noteInstalled);
  display.addEventListener('change', ({ matches }) => state.noteDisplay(matches));
};

export const createInstall = ({ page, button, dialog, isEnabled }) => {
  if (!isEnabled || !page.isSecureContext) return;
  const { navigator } = page;
  const display = page.matchMedia(APP_WINDOW_QUERY);
  const state = createInstallState({
    isStandalone: isAppWindow(page),
    guide: resolveInstallGuide(navigator),
  });

  const render = (option) => {
    button.hidden = option === InstallOption.NONE;
  };

  button.onclick = async () => {
    switch (state.option) {
      case InstallOption.PROMPT:
        await state.acceptOffer();
        break;
      case InstallOption.GUIDE:
        await dialog.ask(INSTALL_GUIDES[state.guide]);
        break;
      default:
        break;
    }
  };

  watchBrowser(page, state, display);
  state.onChange(render);
  render(state.option);
};
