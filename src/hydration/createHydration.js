import Phaser from 'phaser';
import { UseKind, useKindOf } from '../domain/consume.js';
import { ItemId } from '../domain/items.js';
import { selectedItemOf } from '../domain/selection.js';
import { WATER_SOURCES, findShore, findWells } from '../domain/waterSources.js';
import { createHydrationSession } from './hydrationSession.js';

const MESSAGE_DURATION_MS = 3000;

const describeSpeaker = ({ sourceId }) => ({
  name: WATER_SOURCES[sourceId].label,
  role: WATER_SOURCES[sourceId].place,
});

const isHandBusy = (itemId) =>
  itemId === ItemId.FISHING_ROD || useKindOf(itemId) === UseKind.EAT;

export const createHydration = (scene, { regionId, map, store, player, hud, announcer, effects }) => {
  const wells = findWells(map);
  const session = createHydrationSession({
    store,
    presenter: {
      ...effects,
      announce: (text) => announcer.announce(text, MESSAGE_DURATION_MS),
      renderPanel: (panel) =>
        hud.panel.render(panel && { ...panel, speaker: describeSpeaker(panel) }),
    },
  });
  scene.events.once(Phaser.Scenes.Events.SHUTDOWN, session.close);

  return {
    session,
    wells,
    get shore() {
      return isHandBusy(selectedItemOf(store.state))
        ? null
        : findShore(regionId, map, player.target);
    },
  };
};
