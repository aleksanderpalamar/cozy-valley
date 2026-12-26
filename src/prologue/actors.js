import { EffectFrame, TextureKey } from '../assets.js';
import { toPixels } from '../domain/location.js';
import { Activity } from '../domain/movement.js';
import { Direction } from '../domain/direction.js';
import { Role } from '../domain/prologue/script.js';
import { animationKey, registerPlayerAnimations } from '../player/playerAnimations.js';
import { Depth } from '../scenes/depth.js';
import { playGrandfatherAnimation, playVillagerAnimation } from '../village/villagerAnimations.js';

const STROLL_SPEED = 40;
const STROLL_PACE = 0.65;
const SHADOW_ALPHA = 0.8;

const TEXTURES = Object.freeze({
  [Role.GRANDFATHER]: TextureKey.GRANDFATHER,
  [Role.VILLAGER]: TextureKey.VILLAGERS,
  [Role.PROTAGONIST]: TextureKey.PLAYER,
});

const PLAYERS = Object.freeze({
  [Role.GRANDFATHER]: playGrandfatherAnimation,
  [Role.VILLAGER]: playVillagerAnimation,
  [Role.PROTAGONIST]: (_scene, sprite, { activity, facing }) =>
    sprite.play(animationKey(activity, facing), true),
});

const headingOf = (from, to) => {
  if (from.x !== to.x) return to.x > from.x ? Direction.RIGHT : Direction.LEFT;
  return to.y > from.y ? Direction.DOWN : Direction.UP;
};

export const createActor = (scene, { role, npcId, path, facing, turn, restMs }, { isStill }) => {
  registerPlayerAnimations(scene.anims);
  const points = path.map(toPixels);
  const start = isStill ? points.at(-1) : points[0];
  const shadow = scene.add
    .image(0, 0, TextureKey.PROPS, EffectFrame.SHADOW)
    .setAlpha(SHADOW_ALPHA)
    .setDepth(Depth.GROUND_DECORATION);
  const sprite = scene.add.sprite(start.x, start.y, TEXTURES[role]);
  let isWalking = false;
  let onRest = () => {};

  const settle = () => {
    const feet = sprite.y + sprite.height / 2;
    sprite.setDepth(feet);
    shadow.setPosition(sprite.x, feet - 1);
  };

  const pose = (activity, direction) => {
    isWalking = activity === Activity.WALKING;
    PLAYERS[role](scene, sprite, { npcId, activity, facing: direction });
    sprite.anims.timeScale = isWalking ? STROLL_PACE : 1;
  };

  const rest = (spot) => {
    pose(Activity.IDLE, facing);
    onRest(spot);
  };

  const arrive = (next) => {
    if (restMs === 0) {
      walkTo(next);
      return;
    }
    rest(path[next - 1]);
    if (next < points.length) scene.time.delayedCall(restMs, walkTo, [next]);
  };

  const walkTo = (next) => {
    if (next === points.length) {
      rest(path.at(-1));
      return;
    }
    const [from, to] = [points[next - 1], points[next]];
    pose(Activity.WALKING, headingOf(from, to));
    scene.tweens.add({
      targets: sprite,
      ...to,
      duration: (Math.hypot(to.x - from.x, to.y - from.y) / STROLL_SPEED) * 1000,
      onUpdate: settle,
      onComplete: () => arrive(next + 1),
    });
  };


  return {
    sprite,
    begin() {
      settle();
      arrive(isStill ? points.length : 1);
    },
    onRest(listener) {
      onRest = listener;
    },
    hearLine(line) {
      if (turn !== null && line === turn.line && !isWalking) pose(Activity.IDLE, turn.facing);
    },
  };
};
