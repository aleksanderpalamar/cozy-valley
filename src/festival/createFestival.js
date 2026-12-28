import Phaser from 'phaser';
import { listStations } from '../domain/festival/decoration.js';
import { describeMoment } from '../exploration/describeFind.js';
import { frameMsOf } from '../scenes/frameTime.js';
import { createBouquetDisplay } from './bouquetDisplay.js';
import { createDance } from './dance/createDance.js';
import { createFestivalNotices } from './festivalNotices.js';
import { createFestivalSession } from './festivalSession.js';
import { createOpening } from './opening/createOpening.js';
import { createFestiveMotion } from './festiveMotion.js';
import { STATION_LABELS } from './stations/stations.js';

const MESSAGE_DURATION_MS = 3_500;
const GATHERING_REACH = 150;

const isNear = (position) => ({ x, y }) =>
  Math.hypot(x - position.x, y - position.y) <= GATHERING_REACH;

export const createFestival = (scene, context) => {
  const { hud, regionId, store, village, player, landscape, announcer, soundEvents } = context;
  const { reader } = hud;
  const views = [
    createFestivalNotices(context),
    createFestiveMotion(scene, context),
    createBouquetDisplay(scene, context),
  ];

  const session = createFestivalSession({
    store,
    render: reader.render,
    resizeText: reader.resizeText,
    announce: soundEvents.announce,
    dance: createDance(context),
    companions: () => village.villagers.filter(isNear(player.position)).map(({ npcId }) => npcId),
    showMoment: (momentId) => announcer.announce(describeMoment(momentId), MESSAGE_DURATION_MS),
  });

  scene.events.once(Phaser.Scenes.Events.SHUTDOWN, session.close);

  const opening = createOpening(scene, context);

  let placesOf = null;
  let places = [];

  return {
    session,
    opening,
    get places() {
      if (placesOf !== landscape.current) {
        placesOf = landscape.current;
        places = listStations(store.state, regionId).map((station) => ({
          ...station,
          label: STATION_LABELS[station.stationId],
        }));
      }
      return places;
    },
    open({ stationId }) {
      announcer.clear();
      reader.bind({
        onChoose: session.choose,
        onClose: session.close,
        onSpot: session.pickSpot,
      });
      session.open(stationId);
    },
    update() {
      opening.update(frameMsOf(scene));
      views.forEach((view) => view.update());
    },
  };
};
