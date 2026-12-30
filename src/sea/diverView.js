import { TextureKey } from '../assets.js';
import { RegionId } from '../domain/regionIds.js';
import { SoundCue } from '../domain/soundscape/soundCues.js';
import { isSubmerged } from '../domain/sea/seaPlaces.js';
import { Depth } from '../scenes/depth.js';

const BREATH = Object.freeze({ every: 2.6, bubbles: 4, lift: 12 });
const STROKE_SECONDS = 0.8;
const RIPPLE = Object.freeze({ speed: 2.2, drop: 1 });
const NO_DIVER = Object.freeze({ update: () => {} });

const createStrokes = ({ player, soundEvents }) => {
  let swum = 0;
  return (seconds) => {
    swum = player.isWalking ? swum + seconds : STROKE_SECONDS * 0.6;
    if (swum < STROKE_SECONDS) return;
    swum = 0;
    soundEvents.announce(SoundCue.SWIM_STROKE);
  };
};

const createBreathing = (scene, { player, visualEffects }) => {
  const bubbles = scene.add
    .particles(0, 0, TextureKey.BUBBLE, {
      lifespan: 2400,
      speedY: { min: -34, max: -20 },
      speedX: { min: -5, max: 5 },
      x: { min: -3, max: 3 },
      y: { min: -4, max: 2 },
      scale: { min: 0.45, max: 1 },
      alpha: { start: 0.85, end: 0 },
      emitting: false,
    })
    .setDepth(Depth.AIR);
  let waited = 0;
  return (seconds) => {
    waited += seconds;
    if (waited < BREATH.every) return;
    waited = 0;
    const { x, y } = player.position;
    bubbles.emitParticleAt(x, y - BREATH.lift, visualEffects.isReduced ? 1 : BREATH.bubbles);
  };
};

const createSwimmer = (scene, context) => {
  const swim = createStrokes(context);
  const breathe = createBreathing(scene, context);
  return {
    update(seconds) {
      swim(seconds);
      breathe(seconds);
    },
  };
};

const createFloater = (scene, context) => {
  const { player, visualEffects } = context;
  const swim = createStrokes(context);
  const ripple = scene.add.image(0, 0, TextureKey.RIPPLE).setAlpha(0.7);
  let time = 0;
  return {
    update(seconds) {
      swim(seconds);
      time += visualEffects.isReduced ? 0 : seconds;
      const { x, y } = player.position;
      const size = 1 + Math.sin(time * RIPPLE.speed) * 0.08;
      ripple.setPosition(Math.round(x), Math.round(y - 6)).setScale(size).setDepth(y + 8);
    },
  };
};

export const createDiverView = (scene, context) => {
  const { regionId, store } = context;
  if (isSubmerged(regionId)) return createSwimmer(scene, context);
  return regionId === RegionId.OPEN_SEA && !store.state.sea.isAboard ? createFloater(scene, context) : NO_DIVER;
};
