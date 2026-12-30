import { EffectFrame, TextureKey } from '../assets.js';
import { InteractionKind } from '../domain/interaction.js';
import { Manifestation } from '../domain/legends/legendIds.js';
import { SignKind } from '../domain/legends/signs.js';
import { Depth } from '../scenes/depth.js';
import { SPARKLE_ANIMATION, registerSparkle } from '../scenes/sparkle.js';
import { ensureSignTexture } from './art/signTexture.js';
import { createSignMotion, isMotionEssential } from './signMotion.js';

const FLAT = Object.freeze([Manifestation.GLINT, Manifestation.BARE_EARTH]);
const HINT_LIFT = 6;
const MARK_LIFT = 20;
const HOST_MARK_GAP = 4;
const MARK_BOB_PIXELS = 2;
const MARK_BOB_MS = 300;
const CALM_MOMENT = 0;

const isHidden = ({ hostLabel = null }) => hostLabel !== null;

const keyOf = ({ signKind, signId, isQuiet }) => `${signKind}:${signId}:${isQuiet}`;

const createArt = (scene, sign) => {
  if (isHidden(sign)) return [];
  const isTrace = sign.signKind === SignKind.TRACE;
  const key = ensureSignTexture(scene.textures, { ...sign, isTrace });
  if (key === null) return [];
  const isFlat = FLAT.includes(sign.manifestation);
  return [
    scene.add
      .image(Math.round(sign.x), Math.round(sign.y - sign.lift), key)
      .setDepth(isFlat ? Depth.GROUND_DECORATION : sign.y),
  ];
};

const hintSpotOf = (sign, props) =>
  isHidden(sign) ? props.find(sign).getCenter() : { x: sign.x, y: sign.y - sign.lift - HINT_LIFT };

const createHint = (scene, sign, props) => {
  if (sign.isQuiet) return [];
  const { x, y } = hintSpotOf(sign, props);
  return [
    scene.add
      .sprite(x, y, TextureKey.PROPS, EffectFrame.SPARKLES.at(-1))
      .setDepth(Depth.AIR - 1)
      .play(SPARKLE_ANIMATION),
  ];
};

const createNode = (scene, sign, { isReduced, props }) => {
  const hasMotion = !isReduced || isMotionEssential(sign);
  const motion = hasMotion ? createSignMotion(scene, sign) : { parts: [], update: () => undefined };
  const parts = [...createArt(scene, sign), ...createHint(scene, sign, props), ...motion.parts];
  motion.update(CALM_MOMENT);
  return {
    isReduced,
    update: (now) => !isReduced && motion.update(now),
    destroy: () => parts.forEach((part) => part.destroy()),
  };
};

export const createSignsView = (scene, { visualEffects, props }) => {
  registerSparkle(scene.anims);
  const nodes = new Map();
  const mark = scene.add
    .image(0, 0, TextureKey.PROPS, EffectFrame.MARK_LOOK)
    .setOrigin(0.5, 1)
    .setDepth(Depth.AIR)
    .setVisible(false);

  const discard = (isKept) =>
    [...nodes].forEach(([key, node]) => {
      if (isKept(key, node)) return;
      node.destroy();
      nodes.delete(key);
    });

  const markSpotOf = (sign) => {
    if (!isHidden(sign)) return { x: sign.x, y: sign.y - sign.lift - MARK_LIFT };
    const { x, y } = props.find(sign).getTopCenter();
    return { x, y: y - HOST_MARK_GAP };
  };

  const renderMark = (interaction) => {
    const isNear = interaction?.kind === InteractionKind.SIGN;
    mark.setVisible(isNear);
    if (!isNear) return;
    const bob = Math.round(Math.sin(scene.time.now / MARK_BOB_MS) * MARK_BOB_PIXELS);
    const { x, y } = markSpotOf(interaction);
    mark.setPosition(Math.round(x), Math.round(y) + bob);
  };

  return {
    render(signs, interaction) {
      const { isReduced } = visualEffects;
      const keys = signs.map(keyOf);
      discard((key, node) => keys.includes(key) && node.isReduced === isReduced);
      signs.forEach((sign) => {
        const key = keyOf(sign);
        if (!nodes.has(key)) nodes.set(key, createNode(scene, sign, { isReduced, props }));
        nodes.get(key).update(scene.time.now);
      });
      renderMark(interaction);
    },
  };
};
