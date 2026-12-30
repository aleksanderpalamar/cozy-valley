import { SearchOutcome, UpdateOutcome } from '../offline/offlineStates.js';
import {
  APPLYING,
  SEARCHING,
  UpdateChoice,
  describePanel,
  describeProblem,
  describeSearch,
  describeUnsaved,
} from './updateMessages.js';

const isRetrying = (choice) => choice === UpdateChoice.RETRY;

export const createUpdateFlow = ({ dialog, client, secureGame, installed }) => {
  let isBusy = false;

  const once = (action) => async () => {
    if (isBusy) return;
    isBusy = true;
    try {
      await action();
    } finally {
      isBusy = false;
    }
  };

  const apply = async () => {
    const closeNotice = dialog.show(APPLYING);
    const { isSafe, reason } = await secureGame();
    const outcome = isSafe ? await client.applyUpdate() : null;
    if (outcome === UpdateOutcome.APPLIED) return;
    closeNotice();
    if (outcome === UpdateOutcome.NONE) return;
    const problem = isSafe ? describeProblem(outcome) : describeUnsaved(reason);
    if (isRetrying(await dialog.ask(problem))) await apply();
  };

  const showPanel = async () => {
    const release = await client.describeNewest();
    const choice = await dialog.ask(describePanel(installed, release));
    if (choice === UpdateChoice.APPLY) await apply();
  };

  const search = async () => {
    if (client.hasUpdate) return showPanel();
    const closeNotice = dialog.show(SEARCHING);
    const outcome = await client.search();
    closeNotice();
    if (outcome === SearchOutcome.READY) return showPanel();
    const release = outcome === SearchOutcome.CURRENT ? await client.describeNewest() : null;
    return isRetrying(await dialog.ask(describeSearch(outcome, release))) ? search() : undefined;
  };

  return { open: once(search) };
};
