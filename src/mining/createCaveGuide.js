import Phaser from 'phaser';
import { levelOf } from '../domain/cave/caveLevels.js';
import { describeCaveSign, findDepositAt } from './describeCaveSign.js';

const SILENT_GUIDE = Object.freeze({ update: () => {} });

export const createCaveGuide = (scene, { regionId, landscape, player, store, hud }) => {
  if (levelOf(regionId) === null) return SILENT_GUIDE;
  let shown = null;

  scene.events.once(Phaser.Scenes.Events.SHUTDOWN, () => hud.caveSign.render(null));

  const isSame = (next) =>
    shown !== null &&
    shown.prop === next.prop &&
    ['library', 'land', 'exploration'].every((source) => shown[source] === next[source]);

  return {
    update() {
      const { library, land, exploration } = store.state;
      const next = { library, land, exploration, prop: findDepositAt(landscape.current, player.target) };
      if (isSame(next)) return;
      shown = next;
      hud.caveSign.render(describeCaveSign(store.state, regionId, next.prop));
    },
  };
};
