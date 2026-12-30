import Phaser from 'phaser';
import { createBagSession } from './bagSession.js';

export const createBag = (scene, { regionId, store, hud, landscape, canOpen, onBuild, onConsume }) => {
  const session = createBagSession({
    regionId,
    store,
    readFloor: () => landscape.current,
    render: hud.bag.render,
    onBuild,
    onConsume,
  });
  const toggle = () => {
    if (session.isOpen() || canOpen()) session.toggle();
  };

  hud.bag.bind({
    onToggle: toggle,
    onPage: session.open,
    onChoose: session.choose,
    onEat: session.eat,
    onMark: session.mark,
    onDrop: session.drop,
  });
  scene.events.once(Phaser.Scenes.Events.SHUTDOWN, session.close);
  return { ...session, toggle };
};
