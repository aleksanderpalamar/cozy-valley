import Phaser from 'phaser';
import { UseKind, useKindOf } from '../domain/consume.js';
import { ItemId } from '../domain/items.js';
import { selectedItemOf } from '../domain/selection.js';
import { WATER_SOURCES, findShore, findWells } from '../domain/waterSources.js';
import { FAILURE_MESSAGES } from '../failureMessages.js';
import { createHydrationSession } from './hydrationSession.js';
import { createRefillSession } from './refillSession.js';

const MESSAGE_DURATION_MS = 3000;
const REFILL_MESSAGE = 'Regador cheio! As plantas agradecem.';

const describeSpeaker = ({ sourceId }) => ({
  name: WATER_SOURCES[sourceId].label,
  role: WATER_SOURCES[sourceId].place,
});

const isHandBusy = (itemId) =>
  itemId === ItemId.FISHING_ROD || useKindOf(itemId) === UseKind.EAT;

export const createHydration = (scene, { regionId, map, store, player, hud, announcer, effects }) => {
  const wells = findWells(map);
  const announce = (text) => announcer.announce(text, MESSAGE_DURATION_MS);
  const refilling = createRefillSession({
    regionId,
    map,
    store,
    presenter: {
      showFailure: (reason) => announce(FAILURE_MESSAGES[reason]),
      showRefill(result) {
        effects.showFill(result);
        announce(REFILL_MESSAGE);
      },
    },
  });
  const session = createHydrationSession({
    store,
    presenter: {
      ...effects,
      announce,
      renderPanel: (panel) =>
        hud.panel.render(panel && { ...panel, speaker: describeSpeaker(panel) }),
    },
  });
  scene.events.once(Phaser.Scenes.Events.SHUTDOWN, session.close);

  return {
    session,
    open: (source) => (refilling.isReady ? refilling.refill() : session.open(source)),
    use: () => refilling.use(player.target),
    get places() {
      const { isReady: isRefill } = refilling;
      return [...wells.map((well) => ({ ...well, isRefill })), ...refilling.barrels];
    },
    get refillSource() {
      return refilling.findSource(player.target);
    },
    get shore() {
      return isHandBusy(selectedItemOf(store.state))
        ? null
        : findShore(regionId, map, player.target);
    },
  };
};
