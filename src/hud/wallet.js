import { createElement, createItemIcon } from './elements.js';

const COIN_ICON = 8;
const CHANGE_ANIMATION = [{ transform: 'scale(1.25)' }, { transform: 'scale(1)' }];
const CHANGE_DURATION_MS = 260;

export const formatCoins = (balance) => balance.toLocaleString('pt-BR');

export const createWallet = (container) => ({
  render(balance) {
    if (!container) return;
    container.replaceChildren(
      createItemIcon(COIN_ICON),
      createElement('span', 'wallet-balance', formatCoins(balance)),
    );
    container.hidden = false;
    container.animate(CHANGE_ANIMATION, CHANGE_DURATION_MS);
  },
});
