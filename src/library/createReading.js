import Phaser from 'phaser';
import { findReadingPlaces } from '../domain/library/readingPlaces.js';
import { createReadingSession } from './readingSession.js';

export const createReading = (scene, { hud, regionId, store }) => {
  const session = createReadingSession({
    store,
    render: hud.reader.render,
    resizeText: hud.reader.resizeText,
  });
  hud.reader.bind({ onChoose: session.choose, onClose: session.close });
  scene.events.once(Phaser.Scenes.Events.SHUTDOWN, session.close);

  return {
    session,
    places: findReadingPlaces(regionId),
    open: session.open,
  };
};
