import { TextureKey } from '../assets.js';
import { Direction } from '../domain/direction.js';
import { RegionId } from '../domain/regionIds.js';
import { SoundCue } from '../domain/soundscape/soundCues.js';
import { isSubmerged } from '../domain/sea/seaPlaces.js';
import { Depth } from '../scenes/depth.js';
import { createRipples } from '../water/ripples.js';

const BREATH = Object.freeze({ every: 2.6, bubbles: 4, lift: 12 });
const MOUTH_AHEAD = Object.freeze({ [Direction.LEFT]: -12, [Direction.RIGHT]: 12, [Direction.UP]: 0, [Direction.DOWN]: 0 });
const STROKE_SECONDS = 0.8;
const RINGS = Object.freeze({
  still: Object.freeze({ every: 1.6, size: 24, seconds: 1.8 }),
  moving: Object.freeze({ every: 0.5, size: 20, seconds: 1 }),
});
const ARRIVAL_BUBBLES = 14;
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
  let waited = BREATH.every;
  let count = ARRIVAL_BUBBLES;
  return (seconds) => {
    waited += seconds;
    if (waited < BREATH.every) return;
    waited = 0;
    const { x, y } = player.position;
    const ahead = MOUTH_AHEAD[player.facing] * (player.isWalking ? 1 : 0.4);
    bubbles.emitParticleAt(x + ahead, y - BREATH.lift, visualEffects.isReduced ? 1 : count);
    count = BREATH.bubbles;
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
  const ripples = createRipples(scene, Depth.WATER_EFFECTS);
  let untilRing = 0;

  const ringAround = (seconds) => {
    untilRing -= seconds;
    if (untilRing > 0 || visualEffects.isReduced) return;
    const { every, ...ring } = player.isWalking ? RINGS.moving : RINGS.still;
    untilRing = every;
    const { x, y } = player.position;
    ripples.add({ x, y, ...ring });
  };

  return {
    update(seconds) {
      swim(seconds);
      ringAround(seconds);
      ripples.update(seconds);
    },
  };
};

export const createDiverView = (scene, context) => {
  const { regionId, store } = context;
  if (isSubmerged(regionId)) return createSwimmer(scene, context);
  return regionId === RegionId.OPEN_SEA && !store.state.sea.isAboard ? createFloater(scene, context) : NO_DIVER;
};
