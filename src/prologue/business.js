import Phaser from 'phaser';
import { EffectFrame, TextureKey } from '../assets.js';
import { Direction } from '../domain/direction.js';
import { toPixels } from '../domain/location.js';
import { Business, wateredTile } from '../domain/prologue/script.js';
import { LightColor } from '../domain/regionLights.js';
import { createWateringCan } from '../farming/wateringCan.js';
import { poseWateringCan } from '../farming/wateringPose.js';
import { Depth } from '../scenes/depth.js';

const WATERING = Object.freeze({ tiltMs: 260, pourMs: 1_100, fallMs: 430 });
const WATER_FALL = 19;
const LANTERN = Object.freeze({ offsetX: 9, offsetY: 6, halo: 0.6, flame: 0.14, alpha: 0.55 });

const water = (scene, actor) => {
  const wateringCan = createWateringCan(scene, WATERING);
  actor.onRest((spot) => {
    const plant = toPixels(wateredTile(spot));
    wateringCan.water(poseWateringCan(plant, Direction.RIGHT, WATER_FALL));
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
