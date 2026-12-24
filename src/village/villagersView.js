import { EffectFrame, TextureKey } from '../assets.js';
import { TILE_SIZE } from '../domain/terrain.js';
import { Depth } from '../scenes/depth.js';
import { playVillagerAnimation } from './villagerAnimations.js';

const FEET = Object.freeze({ width: 12, height: 6, offsetX: 8, offsetY: 27 });
const MARK_HEIGHT = 36;
const MARK_BOB_PIXELS = 2;
const MARK_BOB_MS = 300;
const SHADOW_ALPHA = 0.8;
const APPEAR_MS = 350;
const CELEBRATION = Object.freeze({
  frame: EffectFrame.GLINT,
  lifespan: 800,
  speed: { min: 25, max: 75 },
  gravityY: 60,
  scale: { start: 1.6, end: 0.4 },
  emitting: false,
});
const CELEBRATION_COUNT = 24;

const createBody = (scene, npcId, playerSprite, onPress) => {
  const sprite = scene.physics.add
    .sprite(0, 0, TextureKey.VILLAGERS)
    .setOrigin(0.5, 1)
    .setImmovable(true)
    .setInteractive({ useHandCursor: true })
    .on('pointerdown', () => onPress(npcId));
  sprite.body.setSize(FEET.width, FEET.height, false).setOffset(FEET.offsetX, FEET.offsetY);
  scene.physics.add.collider(playerSprite, sprite);
  return sprite;
};

const createFigure = (scene, npcId, playerSprite, onPress) => ({
  sprite: createBody(scene, npcId, playerSprite, onPress),
  shadow: scene.add
    .image(0, 0, TextureKey.PROPS, EffectFrame.SHADOW)
    .setAlpha(SHADOW_ALPHA)
    .setDepth(Depth.GROUND_DECORATION),
  mark: scene.add
    .image(0, 0, TextureKey.PROPS, EffectFrame.MARK_TALK)
    .setOrigin(0.5, 1)
    .setDepth(Depth.AIR),
});

const placeFigure = (scene, { sprite, shadow, mark }, { x, y }) => {
  const left = Math.round(x);
  const bottom = Math.round(y + TILE_SIZE / 2);
  const bob = Math.round(Math.sin(scene.time.now / MARK_BOB_MS) * MARK_BOB_PIXELS);

  sprite.setPosition(left, bottom).setDepth(bottom);
  shadow.setPosition(left, bottom - 1);
  mark.setPosition(left, bottom - MARK_HEIGHT + bob);
};

const showMark = (mark, frame) => {
  mark.setVisible(frame !== null);
  if (frame) mark.setFrame(frame);
};

const showFigure = (scene, { sprite, shadow }) => {
  if (sprite.visible) return;
  sprite.setVisible(true).body.setEnable(true);
  shadow.setVisible(true);
  scene.tweens.add({ targets: sprite, alpha: { from: 0, to: 1 }, duration: APPEAR_MS });
};

const hideFigure = ({ sprite, shadow, mark }) => {
  sprite.setVisible(false).body.setEnable(false);
  shadow.setVisible(false);
  mark.setVisible(false);
};

export const createVillagersView = (scene, { playerSprite, onPress }) => {
  const figures = new Map();
  const figureOf = (npcId) => {
    if (!figures.has(npcId)) {
      figures.set(npcId, createFigure(scene, npcId, playerSprite, onPress));
    }
    return figures.get(npcId);
  };
  const sparks = scene.add.particles(0, 0, TextureKey.PROPS, CELEBRATION).setDepth(Depth.AIR);

  return {
    render(current, resolveMarkFrame) {
      const present = new Set(current.map(({ npcId }) => npcId));
      figures.forEach((figure, npcId) => {
        if (!present.has(npcId)) hideFigure(figure);
      });
      current.forEach((villager) => {
        const figure = figureOf(villager.npcId);
        showFigure(scene, figure);
        placeFigure(scene, figure, villager);
        playVillagerAnimation(scene, figure.sprite, villager);
        showMark(figure.mark, resolveMarkFrame(villager));
      });
    },
    celebrate: ({ x, y }) => sparks.explode(CELEBRATION_COUNT, x, y - TILE_SIZE),
  };
};
