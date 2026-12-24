import { SaveChoice } from './saveMessages.js';

export const createTitleMenu = ({ view, games }) => ({
  async chooseTrip() {
    let trip = null;
    while (trip === null) {
      const choice = await view.ask();
      trip = await (choice === SaveChoice.NEW_GAME ? games.startNew() : games.continueGame());
    }
    view.hide();
    return trip;
  },
});
