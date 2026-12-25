import { summarizeActiveQuests } from '../village/questSummaries.js';

export const bindStatus = (store, { wallet, questTracker, clock }) => {
  const renderWallet = ({ economy }) => wallet.render(economy.balance);
  const renderQuests = (state) => questTracker.render(summarizeActiveQuests(state));

  store.subscribe((state, previous) => {
    clock.render(state.clock);
    if (state.economy.balance !== previous.economy.balance) renderWallet(state);
    if (state.quests !== previous.quests || state.inventory !== previous.inventory) {
      renderQuests(state);
    }
  });
  clock.render(store.state.clock);
  renderWallet(store.state);
  renderQuests(store.state);
};
