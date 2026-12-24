import { summarizeActiveQuests } from '../village/questSummaries.js';

export const bindStatus = (store, { wallet, questTracker }) => {
  const renderWallet = ({ economy }) => wallet.render(economy.balance);
  const renderQuests = (state) => questTracker.render(summarizeActiveQuests(state));

  store.subscribe((state, previous) => {
    if (state.economy.balance !== previous.economy.balance) renderWallet(state);
    if (state.quests !== previous.quests || state.inventory !== previous.inventory) {
      renderQuests(state);
    }
  });
  renderWallet(store.state);
  renderQuests(store.state);
};
