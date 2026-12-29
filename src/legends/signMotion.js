import Phaser from 'phaser';
import { EffectFrame, TextureKey } from '../assets.js';
import { Manifestation } from '../domain/legends/legendIds.js';
import { Depth } from '../scenes/depth.js';

const TURN = 2 * Math.PI;
const WHIRL = Object.freeze({ leaves: 10, height: 26, radius: 20, turnMs: 2_400 });
const LEAF_TINTS = Object.freeze([0xe08a3c, 0xf3bb5d, 0xb5523b]);
const GLOW = Object.freeze({ beads: 12, gapMs: 210, turnMs: 9_000, width: 40, height: 15, scale: 0.13 });
const GLOW_TINTS = Object.freeze([0xffe9a8, 0xf3bb5d, 0x9fd8e8]);
const RIPPLES = Object.freeze({ count: 4, right: 60, rise: 18, width: 14, height: 26, turnMs: 3_400 });
const HALO = Object.freeze({ tint: 0xffc37a, scale: 0.55, alpha: 0.32, pulse: 0.1, breathMs: 2_600, lift: 14 });
const KNOCK = Object.freeze({ everyMs: 4_200, beats: Object.freeze([0, 420, 840]), ringMs: 700, tint: 0xf3dfb0 });
const DUST = Object.freeze({
  frame: EffectFrame.SMOKE,
  tint: 0xd9b88f,
  x: { min: -22, max: 22 },
  y: { min: -2, max: 6 },
  speedX: { min: -12, max: -4 },
  speedY: { min: -8, max: -2 },
  lifespan: 2_200,
  frequency: 180,
  alpha: { start: 0.8, end: 0 },
  scale: { start: 0.8, end: 1.6 },
});

const image = (scene, frame, depth) => scene.add.image(0, 0, TextureKey.PROPS, frame).setDepth(depth);

const spinLeaves = (scene, { x, y }) => {
  const leaves = Array.from({ length: WHIRL.leaves }, (_, index) =>
    image(scene, EffectFrame.LEAF, y).setTintFill(LEAF_TINTS[index % LEAF_TINTS.length]),
  );
  return {
    parts: leaves,
    update: (now) =>
      leaves.forEach((leaf, index) => {
        const share = index / WHIRL.leaves;
        const angle = (now / WHIRL.turnMs + share * 2) * TURN;
        const radius = WHIRL.radius * (0.3 + share);
        leaf
          .setPosition(x + Math.cos(angle) * radius, y + 6 - share * WHIRL.height + Math.sin(angle) * radius * 0.3)
          .setRotation(angle)
          .setDepth(y + Math.sin(angle));
      }),
  };
};

const crawlLight = (scene, { x, y }) => {
  const beads = Array.from({ length: GLOW.beads }, (_, index) =>
    image(scene, EffectFrame.GLOW, Depth.LIGHT)
      .setBlendMode(Phaser.BlendModes.ADD)
      .setTint(GLOW_TINTS[index % GLOW_TINTS.length])
      .setScale(GLOW.scale * (1 - index / (GLOW.beads * 1.6))),
  );
  return {
    parts: beads,
    update: (now) =>
      beads.forEach((bead, index) => {
        const angle = ((now - index * GLOW.gapMs) / GLOW.turnMs) * TURN;
        bead.setPosition(
          x + Math.cos(angle) * GLOW.width,
          y + Math.sin(angle) * GLOW.height + Math.sin(angle * 6) * 4,
        );
      }),
  };
};

const singWater = (scene, { x, y }) => {
  const rings = Array.from({ length: RIPPLES.count }, () => image(scene, EffectFrame.RIPPLE, Depth.WATER_EFFECTS));
  return {
    parts: rings,
    update: (now) =>
      rings.forEach((ring, index) => {
        const share = (now / RIPPLES.turnMs + index / RIPPLES.count) % 1;
        ring
          .setPosition(
            x + RIPPLES.right + ((index % 2) - 0.5) * RIPPLES.width,
            y - RIPPLES.rise + (index / RIPPLES.count - 0.5) * RIPPLES.height - share * 8,
          )
          .setAlpha(Math.sin(share * Math.PI))
          .setScale(0.6 + share);
      }),
  };
};

const raiseDust = (scene, { x, y }) => {
  const halo = image(scene, EffectFrame.GLOW, Depth.LIGHT)
    .setPosition(x, y - HALO.lift)
    .setBlendMode(Phaser.BlendModes.ADD)
    .setTint(HALO.tint)
    .setScale(HALO.scale);
  const dust = scene.add.particles(x, y, TextureKey.PROPS, DUST).setDepth(y + 1);
  return {
    parts: [halo, dust],
    update: (now) => halo.setAlpha(HALO.alpha + Math.sin((now / HALO.breathMs) * TURN) * HALO.pulse),
  };
};

const knockRoot = (scene, { x, y }) => {
  const rings = KNOCK.beats.map(() => image(scene, EffectFrame.RIPPLE, y + 1).setTint(KNOCK.tint));
  return {
    parts: rings,
    update: (now) =>
      rings.forEach((ring, index) => {
        const share = ((now % KNOCK.everyMs) - KNOCK.beats[index]) / KNOCK.ringMs;
        const isRinging = share >= 0 && share < 1;
        ring
          .setPosition(x + (index - 1) * 8, y - 4)
          .setAlpha(isRinging ? 1 - share : 0)
          .setScale(0.4 + Math.max(share, 0) * 0.8);
      }),
  };
};

const MOTIONS = Object.freeze({
  [Manifestation.WHIRL]: spinLeaves,
  [Manifestation.GLOW]: crawlLight,
  [Manifestation.RIPPLES]: singWater,
  [Manifestation.DUST]: raiseDust,
  [Manifestation.KNOCKS]: knockRoot,
});

const STILL = Object.freeze({ parts: Object.freeze([]), update: () => undefined });

export const createSignMotion = (scene, sign) => MOTIONS[sign.manifestation]?.(scene, sign) ?? STILL;

const ESSENTIAL = Object.freeze([Manifestation.GLOW]);

export const isMotionEssential = ({ manifestation }) => ESSENTIAL.includes(manifestation);
