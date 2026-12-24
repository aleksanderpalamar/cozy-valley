import { SaveChoice } from '../saves/saveMessages.js';

const Screen = Object.freeze({ TITLE: 'title', GAME: 'game' });

export const createTitleView = (root) => {
  const menu = root.querySelector('#title-menu');
  const newGame = menu.querySelector('#new-game');
  const continueGame = menu.querySelector('#continue-game');

  const show = (screen) => {
    root.body.dataset.screen = screen;
    menu.hidden = screen !== Screen.TITLE;
  };

  return {
    ask: () =>
      new Promise((resolve) => {
        show(Screen.TITLE);
        newGame.onclick = () => resolve(SaveChoice.NEW_GAME);
        continueGame.onclick = () => resolve(SaveChoice.CONTINUE);
        continueGame.focus();
      }),
    hide: () => show(Screen.GAME),
  };
};
