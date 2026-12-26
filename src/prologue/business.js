import Phaser from 'phaser';
import { EffectFrame, TextureKey } from '../assets.js';
import { ItemId } from '../domain/items.js';
import { Business } from '../domain/prologue/script.js';
import { LightColor } from '../domain/regionLights.js';
import { ITEM_CATALOG } from '../itemCatalog.js';
import { Depth } from '../scenes/depth.js';

const CAN = Object.freeze({ offsetX: 12, offsetY: 6, tilt: 38, tiltMs: 260, pourMs: 1_100 });
const SPOUT = Object.freeze({ offsetX: 18, offsetY: 13 });
const STREAM = Object.freeze({
  frame: EffectFrame.DROP,
  frequency: 45,
  lifespan: 430,
  speedX: { min: 2, max: 16 },
  speedY: { min: 10, max: 24 },
  gravityY: 110,
  alpha: { start: 1, end: 0.4 },
  emitting: false,
});
const LANTERN = Object.freeze({ offsetX: 9, offsetY: 6, halo: 0.6, flame: 0.14, alpha: 0.55 });

const water = (scene, actor) => {
  const { sprite } = actor;
  const stream = scene.add.particles(0, 0, TextureKey.PROPS, STREAM).setDepth(Depth.AIR);
  const can = scene.add
    .image(0, 0, TextureKey.ITEMS, ITEM_CATALOG[ItemId.WATERING_CAN].icon)
    .setFlipX(true)
    .setDepth(Depth.AIR)
    .setVisible(false);

  const tilt = (angle, onComplete) =>
    scene.tweens.add({
      targets: can,
      angle,
      duration: CAN.tiltMs,
      ease: 'Sine.easeInOut',
      onComplete,
    });

  const finish = () => {
    stream.stop();
    tilt(0, () => can.setVisible(false));
  };

  const pour = () => {
    stream.start();
    scene.time.delayedCall(CAN.pourMs, finish);
  };

  actor.onRest(() => {
    can.setPosition(sprite.x + CAN.offsetX, sprite.y + CAN.offsetY).setVisible(true);
    stream.setPosition(sprite.x + SPOUT.offsetX, sprite.y + SPOUT.offsetY);
    tilt(CAN.tilt, pour);
  });
};

const createFlame = (scene, scale) =>
  scene.add
    .image(0, 0, TextureKey.PROPS, EffectFrame.GLOW)
    .setScale(scale)
    .setTint(LightColor.FIRE)
    .setAlpha(LANTERN.alpha)
    .setBlendMode(Phaser.BlendModes.ADD)
    .setDepth(Depth.LIGHT);

const carryLantern = (scene, { sprite }) => {
  const flames = [createFlame(scene, LANTERN.halo), createFlame(scene, LANTERN.flame)];
  const follow = () =>
    flames.forEach((flame) =>
      flame.setPosition(sprite.x + LANTERN.offsetX, sprite.y + LANTERN.offsetY),
    );
  follow();
  scene.events.on(Phaser.Scenes.Events.POST_UPDATE, follow);
  scene.events.once(Phaser.Scenes.Events.SHUTDOWN, () =>
    scene.events.off(Phaser.Scenes.Events.POST_UPDATE, follow),
  );
};

const ROUTINES = Object.freeze({
  [Business.WATERING]: water,
  [Business.LANTERN]: carryLantern,
});

export const startBusiness = (scene, actor, business) => ROUTINES[business]?.(scene, actor);
