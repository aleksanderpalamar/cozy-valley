import { EffectFrame, TextureKey } from '../assets.js';
import { landingOf } from '../domain/sea/seaPlaces.js';
import { FEET_CENTER_OFFSET_Y, toPixels } from '../domain/location.js';
import { animationKey } from '../player/playerAnimations.js';
import { standingDepth } from '../player/standingDepth.js';
import { Stroke } from '../player/strokes.js';
import { Depth } from '../scenes/depth.js';
import { createRipples } from '../water/ripples.js';
import { AFLOAT_DROP } from './art/swimmer/swimFrame.js';

const LEAP = Object.freeze({ milliseconds: 560, height: 20 });
const SETTLE_MS = 260;
const RINGS = Object.freeze([16, 26, 36]);
const DROPS = Object.freeze({ leap: 26, duck: 14 });
const SPRAY = Object.freeze({
  frame: EffectFrame.DROP,
  lifespan: 620,
  speed: { min: 34, max: 96 },
  angle: { min: 215, max: 325 },
  gravityY: 230,
  alpha: { start: 1, end: 0 },
  emitting: false,
});
const ignore = () => {};

export const createPlunge = (scene, { player, visualEffects }) => {
  const ripples = createRipples(scene, Depth.WATER_EFFECTS);
  const drops = scene.add.particles(0, 0, TextureKey.PROPS, SPRAY).setDepth(Depth.AIR);
  let isPlaying = false;

  const splash = ({ x, y }, count) => {
    drops.explode(count, x, y + FEET_CENTER_OFFSET_Y);
    RINGS.forEach((size, index) => ripples.add({ x, y: y + FEET_CENTER_OFFSET_Y, size, delay: index * 0.12 }));
  };

  const settle = (swimmer) => swimmer.setDisplayOrigin(swimmer.width / 2, swimmer.height / 2 - AFLOAT_DROP);

  const begin = () => {
    isPlaying = true;
    player.setVisible(false);
    const { x, y } = player.sprite;
    return scene.add.sprite(x, y, TextureKey.SWIMMER);
  };

  const finish = (onDone) => scene.time.delayedCall(SETTLE_MS, onDone);

  const leap = ({ onSplash, onDone }) => {
    const swimmer = begin().play(animationKey(Stroke.LEAP, player.facing));
    const from = { x: swimmer.x, y: swimmer.y };
    const to = toPixels(landingOf(player.location));
    scene.tweens.addCounter({
      from: 0,
      to: 1,
      duration: LEAP.milliseconds,
      onUpdate: (tween) => {
        const share = tween.getValue();
        const ground = from.y + (to.y - from.y) * share;
        swimmer.setPosition(from.x + (to.x - from.x) * share, ground - LEAP.height * 4 * share * (1 - share));
        swimmer.setDepth(standingDepth({ y: ground, height: swimmer.height }, null));
      },
      onComplete: () => {
        settle(swimmer).setPosition(to.x, to.y).play(animationKey(Stroke.TREAD, player.facing));
        splash(to, DROPS.leap);
        onSplash();
        finish(onDone);
      },
    });
  };

  const duck = ({ onSplash, onDone }) => {
    const swimmer = settle(begin());
    swimmer.setDepth(standingDepth(swimmer, FEET_CENTER_OFFSET_Y));
    onSplash();
    swimmer.once('animationcomplete', () => finish(onDone));
    swimmer.play(animationKey(Stroke.DUCK, player.facing));
    splash(swimmer, DROPS.duck);
  };

  const gently = (move) => (steps) => {
    if (visualEffects.isReduced) {
      steps.onSplash();
      steps.onDone();
      return;
    }
    move(steps);
  };

  return {
    leap: gently(leap),
    duck: gently(duck),
    update: ripples.update,
    session: {
      isOpen: () => isPlaying,
      choose: ignore,
      confirm: ignore,
      navigate: ignore,
      close: ignore,
    },
  };
};
