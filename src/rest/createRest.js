import Phaser from 'phaser';
import { createRestSession } from './restSession.js';

const SPEAKER = Object.freeze({ name: 'Sua cama', role: 'Casa da raposinha' });

export const createRest = (scene, { hud, store, onSleep }) => {
  const session = createRestSession({
    store,
    onSleep,
    render: (panel) => hud.panel.render(panel && { ...panel, speaker: SPEAKER }),
  });
  scene.events.once(Phaser.Scenes.Events.SHUTDOWN, session.close);
  return session;
};
