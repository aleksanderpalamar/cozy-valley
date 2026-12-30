import { listDrops, takeDrop } from '../domain/drops.js';
import { FAILURE_MESSAGES } from '../failureMessages.js';
import { describeTake, labelDrop } from './describeTake.js';
import { createDropsView } from './dropsView.js';

const MESSAGE_DURATION_MS = 3000;

const toPlace = ({ dropId, x, y, slot }) => ({
  dropId,
  itemId: slot.itemId,
  label: labelDrop(slot),
  x,
  y,
});

export const createDrops = (scene, { regionId, buildingId, store, announcer, visualEffects }) => {
  const render = createDropsView(scene, { visualEffects });
  const listHere = () => listDrops(store.state, { regionId, buildingId });

  return {
    get places() {
      return listHere().map(toPlace);
    },
    take({ dropId }) {
      const result = takeDrop(store.state, dropId);
      if (result.ok) store.update(result.state);
      const message = result.ok ? describeTake(result) : FAILURE_MESSAGES[result.reason];
      announcer.announce(message, MESSAGE_DURATION_MS);
    },
    update: () => render(listHere()),
  };
};
