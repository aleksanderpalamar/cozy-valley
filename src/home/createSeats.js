import Phaser from 'phaser';
import { nameFurniture } from './furnitureNames.js';
import { createSeatSession } from './seatSession.js';

const PLACE = 'Casa da fazenda';

export const createSeats = (scene, { hud, store }) => {
  const session = createSeatSession({
    store,
    render: (panel) =>
      hud.panel.render(panel && { ...panel, speaker: { name: nameFurniture(panel), role: PLACE } }),
  });
  scene.events.once(Phaser.Scenes.Events.SHUTDOWN, session.close);
  return session;
};
