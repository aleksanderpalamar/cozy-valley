import { toPixels } from '../../domain/location.js';
import { LEAVING_MS, OPENING_MS } from '../../domain/prologue/pacing.js';
import { FADE_MS, followClosely } from '../../scenes/regionCamera.js';
import { scatterFlourish } from './openingFlourish.js';
import { kindleLights } from './openingLights.js';

const LOCKED = 1;
const BLACK = Object.freeze([0, 0, 0]);
const AT_ONCE_MS = 1;

export const createOpeningStage = (scene, { player, landscape, visualEffects }) => {
  const camera = scene.cameras.main;
  let pan = null;
  let effects = [];

  const darken = (durationMs) => camera.fade(durationMs, ...BLACK, true);
  const reveal = (durationMs) => camera.fadeFrom(durationMs, ...BLACK, true);

  const clear = () => {
    pan?.remove();
    pan = null;
    effects.forEach((effect) => effect.destroy());
    effects = [];
  };

  const decorate = (opening) => {
    const lights = kindleLights(scene, landscape.current.props, opening.festivalId, visualEffects);
    if (visualEffects.isReduced || opening.isSheltered) return lights;
    return [...lights, scatterFlourish(scene, opening)];
  };

  return {
    cover: (durationMs) => darken(camera.fadeEffect.isRunning ? AT_ONCE_MS : durationMs),
    raise(opening, durationMs) {
      const { from, to } = opening.camera;
      const isStill = visualEffects.isReduced;
      const focus = toPixels(isStill ? to : from);
      followClosely(camera, focus, LOCKED);
      reveal(OPENING_MS);
      effects = decorate(opening);
      if (isStill) return;
      pan = scene.tweens.add({
        targets: focus,
        ...toPixels(to),
        duration: durationMs - LEAVING_MS,
        ease: 'Sine.easeInOut',
      });
    },
    leave: () => darken(LEAVING_MS),
    restore() {
      clear();
      followClosely(camera, player.sprite);
      reveal(FADE_MS);
    },
  };
};
