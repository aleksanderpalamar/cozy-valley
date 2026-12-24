import Phaser from 'phaser';
import { isGathered } from '../domain/exploration.js';
import { findGatherSpots } from '../domain/gathering.js';
import { POINTS, findPoints } from '../domain/points.js';
import { REGIONS } from '../domain/regions.js';
import { FAILURE_MESSAGES } from '../failureMessages.js';
import { describeFind, describeItem } from './describeFind.js';
import { createDiscoveriesView } from './discoveriesView.js';
import { createExplorationSession } from './explorationSession.js';

const MESSAGE_DURATION_MS = 3500;

const describePanel = (panel) => {
  if (!panel) return null;
  const { label, regionId } = POINTS[panel.pointId];
  return { ...panel, speaker: { name: label, role: REGIONS[regionId].name } };
};

export const createExploration = (scene, { regionId, map, hud, announcer, store, props }) => {
  const points = findPoints(regionId);
  const spots = findGatherSpots(regionId, map);
  const view = createDiscoveriesView(scene, { points, spots, props, store });
  const announce = (text) => announcer.announce(text, MESSAGE_DURATION_MS);
  const session = createExplorationSession({
    store,
    presenter: {
      renderPanel: (panel) => hud.panel.render(describePanel(panel)),
      showFind: (find) => announce(describeFind(find)),
      showFailure: (reason) => announce(FAILURE_MESSAGES[reason]),
      showGathered(itemId, spot) {
        view.celebrate(spot);
        announce(describeItem(itemId));
      },
    },
  });

  scene.events.once(Phaser.Scenes.Events.SHUTDOWN, session.close);

  return {
    session,
    points,
    arrive: () => session.arrive(regionId),
    inspect: session.inspect,
    gather: session.gather,
    get spots() {
      return spots.filter(({ spotId }) => !isGathered(store.state, spotId));
    },
    update(elapsedMs, interaction) {
      session.advance(elapsedMs);
      view.render(interaction);
    },
  };
};
