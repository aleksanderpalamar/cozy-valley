import { createSaveVault } from './saveVault.js';
import { SLOT_IDS } from './slots.js';

export const createSlotShelf = ({ database, codec, reportError }) => {
  const vaults = new Map(
    SLOT_IDS.map((slotId) => [
      slotId,
      createSaveVault({ storage: database.slot(slotId), codec, reportError }),
    ]),
  );

  return {
    vaultOf: (slotId) => vaults.get(slotId),
    list: () =>
      Promise.all(
        [...vaults].map(async ([slotId, vault]) => ({ slotId, ...(await vault.peek()) })),
      ),
  };
};
