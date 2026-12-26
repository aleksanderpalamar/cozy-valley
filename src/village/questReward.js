import { QUESTS } from '../domain/quests.js';
import { ITEM_CATALOG } from '../itemCatalog.js';

export const describeReward = (questId) => {
  const { coins, items } = QUESTS[questId].reward;
  const parts = [
    ...(coins > 0 ? [`${coins} moedas`] : []),
    ...items.map(({ itemId, quantity }) => `${ITEM_CATALOG[itemId].name} ×${quantity}`),
  ];
  return parts.length === 0 ? null : parts.join(' · ');
};
