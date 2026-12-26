import { Reputation, measureReputation } from '../bondLevels.js';
import { isMet, resolvePage } from '../conditions.js';
import { ACCOUNTS } from '../lore/legends/accounts.js';
import { hasHeardAccount, hearAccount } from './folklore.js';

const isFriend = (state, npcId) => measureReputation(state, npcId) >= Reputation.FRIEND.from;

export const listAccounts = (state, npcId) =>
  Object.values(ACCOUNTS).filter(
    (account) => account.npcId === npcId && isMet(state, account.when),
  );

export const tellAccount = (state, accountId) => {
  const { npcId, pages } = ACCOUNTS[accountId];
  const shared = pages.filter(({ isIntimate }) => !isIntimate || isFriend(state, npcId));
  return {
    state: hearAccount(state, accountId),
    isNew: !hasHeardAccount(state, accountId),
    text: resolvePage(state, shared).text,
  };
};
