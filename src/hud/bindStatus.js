import { summarizeActiveQuests } from '../village/questSummaries.js';

const QUEST_SOURCES = Object.freeze(['quests', 'inventory', 'story', 'exploration']);

export const bindStatus = (store, { wallet, questTracker, clock, stamina, needs }) => {
  const renderWallet = ({ economy }) => wallet.render(economy.balance);
  const renderQuests = (state) => questTracker.render(summarizeActiveQuests(state));

  store.subscribe((state, previous) => {
    clock.render(state.clock);
    stamina.render(state.stamina);
    needs.render(state.needs);
    if (state.economy.balance !== previous.economy.balance) renderWallet(state);
    if (QUEST_SOURCES.some((source) => state[source] !== previous[source])) renderQuests(state);
  });
  clock.render(store.state.clock);
  stamina.render(store.state.stamina);
  needs.render(store.state.needs);
  renderWallet(store.state);
  renderQuests(store.state);
};
