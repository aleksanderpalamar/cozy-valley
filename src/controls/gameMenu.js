import { ControlsMode } from './controlsPreference.js';
import { GAME_MENU, MenuChoice, describeControls } from './controlsMessages.js';

export const createGameMenu = ({ dialog, controls, leaveGame }) => {
  let isOpen = false;

  const chooseControls = async () => {
    const choice = await dialog.ask(describeControls(controls.mode));
    if (Object.values(ControlsMode).includes(choice)) controls.setMode(choice);
  };

  const perform = async (choice) => {
    switch (choice) {
      case MenuChoice.CONTROLS:
        await chooseControls();
        return true;
      case MenuChoice.TITLE:
        return leaveGame();
      default:
        return false;
    }
  };

  const once = (action) => async () => {
    if (isOpen) return;
    isOpen = true;
    await action();
    isOpen = false;
  };

  return {
    open: once(async () => {
      while (await perform(await dialog.ask(GAME_MENU)));
    }),
    openControls: once(chooseControls),
  };
};
