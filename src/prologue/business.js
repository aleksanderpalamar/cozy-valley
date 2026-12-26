import Phaser from 'phaser';
import { EffectFrame, TextureKey } from '../assets.js';
import { FarmAction } from '../domain/farmActions.js';
import { Business } from '../domain/prologue/script.js';
import { LightColor } from '../domain/regionLights.js';
import { TILE_SIZE } from '../domain/terrain.js';
import { createActionEffects } from '../farming/actionEffects.js';
import { Depth } from '../scenes/depth.js';

const WATERING_MS = 1700;
const LANTERN = Object.freeze({ offsetX: 9, offsetY: 6, halo: 0.6, flame: 0.14, alpha: 0.55 });

const water = (scene, { sprite }) => {
  const effects = createActionEffects(scene);
  const pour = () =>
    effects.play(
      { action: FarmAction.WATER },
      { column: sprite.x / TILE_SIZE + 0.4, row: sprite.y / TILE_SIZE },
    );
  scene.time.addEvent({ delay: WATERING_MS, loop: true, callback: pour });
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
