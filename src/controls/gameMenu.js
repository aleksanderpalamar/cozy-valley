import { describeSound } from '../audio/soundMessages.js';
import { describeEffects } from '../effects/visualEffects.js';
import { ControlsMode } from './controlsPreference.js';
import { GAME_MENU, MenuChoice, TITLE_SETTINGS, describeControls, withUpdates } from './controlsMessages.js';

export const createGameMenu = ({
  dialog,
  controls,
  effects,
  openAppearance,
  sound,
  openUpdates = null,
  openSaves,
  replayPrologue,
  leaveGame,
}) => {
  let isOpen = false;

  const chooseControls = async () => {
    const choice = await dialog.ask(describeControls(controls.mode));
    if (Object.values(ControlsMode).includes(choice)) controls.setMode(choice);
  };

  const chooseEffects = async () => {
    effects.setMode(await dialog.ask(describeEffects(effects.mode, MenuChoice.CLOSE)));
  };

  const perform = async (choice) => {
    switch (choice) {
      case MenuChoice.SAVE:
        await openSaves();
        return false;
      case MenuChoice.CONTROLS:
        await chooseControls();
        return true;
      case MenuChoice.APPEARANCE:
        await openAppearance(MenuChoice.CLOSE);
        return true;
      case MenuChoice.EFFECTS:
        await chooseEffects();
        return true;
      case MenuChoice.SOUND:
        await dialog.askSound(describeSound(sound, MenuChoice.CLOSE));
        return true;
      case MenuChoice.UPDATES:
        await openUpdates();
        return true;
      case MenuChoice.PROLOGUE:
        replayPrologue();
        return false;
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

  const openMenu = (menu) => {
    const content = openUpdates === null ? menu : withUpdates(menu);
    return once(async () => {
      while (await perform(await dialog.ask(content)));
    });
  };

  return {
    open: openMenu(GAME_MENU),
    openFromTitle: openMenu(TITLE_SETTINGS),
  };
};
