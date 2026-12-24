import { EffectFrame, TextureKey } from '../assets.js';
import { NpcMark } from '../domain/conversation.js';
import { NPCS } from '../domain/npcs.js';
import { TILE_SIZE } from '../domain/terrain.js';
import { Depth } from '../scenes/depth.js';
import { VILLAGER_ROWS } from './villagerSprites.js';

const FRAMES_PER_VILLAGER = 3;
const IDLE_SEQUENCE = Object.freeze([0, 2, 0, 2, 0, 2, 1]);
const IDLE_FRAME_RATE = 2.5;
const MARK_HEIGHT = 36;
const MARK_BOB = Object.freeze({ y: '-=2', duration: 480, yoyo: true, repeat: -1 });
const MARK_FRAMES = Object.freeze({
  [NpcMark.OFFER]: EffectFrame.MARK_OFFER,
  [NpcMark.READY]: EffectFrame.MARK_READY,
});
const SHADOW_ALPHA = 0.8;
const CELEBRATION = Object.freeze({
  frame: EffectFrame.GLINT,
  lifespan: 800,
  speed: { min: 25, max: 75 },
  gravityY: 60,
  scale: { start: 1.6, end: 0.4 },
  emitting: false,
});
const CELEBRATION_COUNT = 24;

const createIdleAnimation = (scene, npcId) => {
  const key = `villager-${npcId}`;
  if (!scene.anims.exists(key)) {
    const firstFrame = VILLAGER_ROWS[npcId] * FRAMES_PER_VILLAGER;
    const frames = IDLE_SEQUENCE.map((frame) => firstFrame + frame);
    scene.anims.create({
      key,
      frames: scene.anims.generateFrameNumbers(TextureKey.VILLAGERS, { frames }),
      frameRate: IDLE_FRAME_RATE,
      repeat: -1,
    });
  }
  return key;
};

const createVillager = (scene, { type: npcId, column, row }, onPress) => {
  const x = (column + 0.5) * TILE_SIZE;
  const bottom = (row + 1) * TILE_SIZE;

  scene.add
    .image(x, bottom - 1, TextureKey.PROPS, EffectFrame.SHADOW)
    .setAlpha(SHADOW_ALPHA)
    .setDepth(Depth.GROUND_DECORATION);
  scene.add
    .sprite(x, bottom, TextureKey.VILLAGERS)
    .setOrigin(0.5, 1)
    .setDepth(bottom)
    .setInteractive({ useHandCursor: true })
    .on('pointerdown', () => onPress(npcId))
    .play(createIdleAnimation(scene, npcId));
  const mark = scene.add
    .image(x, bottom - MARK_HEIGHT, TextureKey.PROPS, EffectFrame.MARK_TALK)
    .setOrigin(0.5, 1)
    .setDepth(Depth.AIR)
    .setVisible(false);
  scene.tweens.add({ targets: mark, ...MARK_BOB });

  return { npcId, x, y: bottom - TILE_SIZE / 2, mark };
};

export const createVillagersView = (scene, map, onPress) => {
  const villagers = map.props
    .filter(({ type }) => type in NPCS)
    .map((prop) => createVillager(scene, prop, onPress));
  const sparks = scene.add.particles(0, 0, TextureKey.PROPS, CELEBRATION).setDepth(Depth.AIR);

  return {
    villagers,
    showMarks(resolveMark, nearbyNpcId) {
      villagers.forEach(({ npcId, mark }) => {
        const frame =
          npcId === nearbyNpcId ? EffectFrame.MARK_TALK : MARK_FRAMES[resolveMark(npcId)];
        mark.setVisible(frame !== undefined);
        if (frame) mark.setFrame(frame);
      });
    },
    celebrate(npcId) {
      const villager = villagers.find((candidate) => candidate.npcId === npcId);
      if (villager) sparks.explode(CELEBRATION_COUNT, villager.x, villager.y - TILE_SIZE);
    },
  };
};
