import Phaser from 'phaser';
import { EffectFrame, TextureKey } from '../assets.js';
import { Behavior } from '../domain/sea/fauna/behaviors.js';
import { SpeciesId } from '../domain/sea/speciesIds.js';
import { Depth } from '../scenes/depth.js';

const { SPINNER_DOLPHIN, LANTERN_FISH, COMB_JELLY, GREEN_TURTLE, EAGLE_RAY, GROUPER } = SpeciesId;

const BEATS = Object.freeze({
  [Behavior.SCHOOL]: 4,
  [Behavior.CRUISE]: 1.6,
  [Behavior.CRAWL]: 3,
  [Behavior.HOVER]: 1.4,
  [Behavior.DEN]: 1.2,
});
const CASTING = Object.freeze([GREEN_TURTLE, EAGLE_RAY, GROUPER]);
const GLOWS = Object.freeze({
  [LANTERN_FISH]: Object.freeze({ color: 0x8fe8ff, size: 0.2, alpha: 0.3 }),
  [COMB_JELLY]: Object.freeze({ color: 0xa9e9ff, size: 0.34, alpha: 0.28 }),
});
const ANCHORED = Object.freeze([Behavior.CRAWL, Behavior.DEN]);
const FLOAT = Object.freeze({ lift: 10, sway: 1.6, speed: 1.5 });
const SUNKEN = Object.freeze({ tint: 0x8fd3ea, alpha: 0.6 });
const LEAP = Object.freeze({ pace: 0.42, from: 0.86, height: 150 });

const createShadow = (scene, speciesId) =>
  CASTING.includes(speciesId)
    ? scene.add.image(0, 0, TextureKey.PROPS, EffectFrame.SHADOW).setAlpha(0.35).setScale(1.7, 1.2).setDepth(Depth.GROUND_DECORATION)
    : null;

const createGlow = (scene, speciesId) => {
  const glow = GLOWS[speciesId];
  if (glow === undefined) return null;
  return scene.add
    .image(0, 0, TextureKey.PROPS, EffectFrame.GLOW)
    .setScale(glow.size)
    .setTint(glow.color)
    .setAlpha(glow.alpha)
    .setBlendMode(Phaser.BlendModes.ADD)
    .setDepth(Depth.LIGHT);
};

const leapOf = (time) => Math.max(0, Math.sin(time * LEAP.pace) - LEAP.from) * LEAP.height;

export const createAnimalSprite = (scene, animal, { isDeep, visualEffects }) => {
  const { speciesId, behavior } = animal;
  const image = scene.add.image(animal.x, animal.y, TextureKey.SEA_ANIMALS, `${speciesId}-0`);
  const shadow = isDeep ? createShadow(scene, speciesId) : null;
  const glow = createGlow(scene, speciesId);
  const isAnchored = ANCHORED.includes(behavior);
  let time = animal.phase * 3;

  const liftOf = () => {
    if (isAnchored) return 0;
    if (!isDeep) return speciesId === SPINNER_DOLPHIN && !visualEffects.isReduced ? leapOf(time) : 0;
    return FLOAT.lift + Math.sin(time * FLOAT.speed) * FLOAT.sway;
  };

  const beatOf = () => {
    const isResting = Math.hypot(animal.velocity.x, animal.velocity.y) < 1.5;
    return Math.floor(time * BEATS[behavior] * (isResting ? 0.35 : 1)) % 2;
  };

  const show = () => {
    const lift = liftOf();
    const y = Math.round(animal.y - lift);
    image
      .setFrame(`${speciesId}-${isAnchored && animal.velocity.x === 0 ? 0 : beatOf()}`)
      .setFlipX(animal.isLeft)
      .setPosition(Math.round(animal.x), y)
      .setDepth(animal.y + 6);
    if (!isDeep) image.setAlpha(lift > 0 ? 1 : SUNKEN.alpha).setTint(lift > 0 ? 0xffffff : SUNKEN.tint);
    shadow?.setPosition(animal.x, animal.y + 12);
    glow?.setPosition(animal.x, y);
  };

  return {
    animal,
    render(seconds, isInView) {
      time += visualEffects.isReduced ? seconds * 0.5 : seconds;
      [image, shadow, glow].forEach((part) => part?.setVisible(isInView));
      if (isInView) show();
    },
  };
};
