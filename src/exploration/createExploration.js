import Phaser from 'phaser';
import { isGathered } from '../domain/exploration.js';
import { GATHERABLES, findGatherSpots, yieldOf } from '../domain/gathering.js';
import { findLivingPoints } from '../domain/home/homePoints.js';
import { POINTS } from '../domain/points.js';
import { isSameTile } from '../domain/tiles.js';
import { RegionId } from '../domain/regionIds.js';
import { REGIONS } from '../domain/regions.js';
import { seasonOf } from '../domain/time/calendar.js';
import { createLastRead } from '../world/lastRead.js';
import { createLighthouseView } from '../lighthouse/createLighthouseView.js';
import { FAILURE_MESSAGES } from '../failureMessages.js';
import { describeFind, describeItem, describeMoment } from './describeFind.js';
import { createBellView } from './bellView.js';
import { createDiscoveriesView } from './discoveriesView.js';
import { createExplorationSession } from './explorationSession.js';

const MESSAGE_DURATION_MS = 3500;

const describePanel = (panel) => {
  if (!panel) return null;
  const { label, regionId } = POINTS[panel.pointId];
  return { ...panel, speaker: { name: label, role: REGIONS[regionId].name } };
};

export const createExploration = (scene, context) => {
  const { regionId, map, landscape, hud, announcer, store, props } = context;
  const readPoints = createLastRead(() => findLivingPoints(store.state, regionId));
  const listPoints = () => readPoints(store.state.home);
  const spots = findGatherSpots(regionId, map);
  const view = createDiscoveriesView(scene, { listPoints, spots, props, store });
  const bell = regionId === RegionId.RUINS ? createBellView(scene, context) : null;
  const lighthouse = createLighthouseView(scene, context);
  const announce = (text) => announcer.announce(text, MESSAGE_DURATION_MS);
  const session = createExplorationSession({
    store,
    presenter: {
      renderPanel: (panel) => hud.panel.render(describePanel(panel)),
      showFind: (find) => announce(describeFind(find)),
      showMoment: (momentId) => announce(describeMoment(momentId)),
      ringBell: (toll) => bell?.ring(toll),
      showRepair: (pointId) => lighthouse.showRepair(POINTS[pointId].prop),
      showFirstLight: () => lighthouse.showFirstLight(),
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
    get points() {
      return listPoints();
    },
    arrive: () => session.arrive(regionId),
    inspect: session.inspect,
    gather: session.gather,
    get spots() {
      const season = seasonOf(store.state);
      return spots
        .filter(
          (spot) =>
            !isGathered(store.state, spot.spotId) &&
            landscape.current.props.some((prop) => prop.type in GATHERABLES && isSameTile(prop, spot)),
        )
        .map((spot) => ({ ...spot, itemId: yieldOf(spot, season) }));
    },
    update(interaction) {
      view.render(interaction);
      bell?.render();
      lighthouse.render();
    },
  };
};
