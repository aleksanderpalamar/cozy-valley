import Phaser from 'phaser';
import { EffectFrame, TextureKey } from '../assets.js';
import { resolveCameraZoom } from '../domain/cameraZoom.js';
import { Direction } from '../domain/direction.js';
import { toPixels } from '../domain/location.js';
import { Activity } from '../domain/movement.js';
import { REGIONS, RegionId, createRegionMap } from '../domain/regions.js';
import { TILE_SIZE } from '../domain/terrain.js';
import { animationKey, registerPlayerAnimations } from '../player/playerAnimations.js';
import { createAmbience } from './ambience.js';
import { chooseOpening } from './chooseOpening.js';
import { Depth } from './depth.js';
import { createPropSprites } from './propSprites.js';
import { createRegionGround } from './regionGround.js';
import { SceneKey } from './sceneKeys.js';

const FADE_MS = 280;
const SHADOW_ALPHA = 0.8;
const HEROINE = Object.freeze({ column: 21.5, row: 15 });
const VIEW = Object.freeze({ column: 21, row: 13.5 });
const DRIFT = Object.freeze({ pixels: 24, durationMs: 14_000 });

export class TitleScene extends Phaser.Scene {
  constructor({ status, viewport, store, chooseTrip }) {
    super(SceneKey.TITLE);
    this.status = status;
    this.viewport = viewport;
    this.store = store;
    this.chooseTrip = chooseTrip;
  }

  create() {
    const result = createRegionMap(RegionId.FARM);
    if (!result.ok) {
      this.status.show(result.error);
      return;
    }
    const { map } = result;
    createRegionGround(this, map, REGIONS[RegionId.FARM]);
    createPropSprites(this, map);
    createAmbience(this, map);
    this.createHeroine();
    this.setUpCamera({ width: map.columns * TILE_SIZE, height: map.rows * TILE_SIZE });
    this.status.hide();
    this.waitForTrip();
  }

  createHeroine() {
    const { x, y } = toPixels(HEROINE);
    registerPlayerAnimations(this.anims);
    const heroine = this.add.sprite(x, y, TextureKey.PLAYER);
    const feet = y + heroine.height / 2;
    this.add
      .image(x, feet - 1, TextureKey.PROPS, EffectFrame.SHADOW)
      .setAlpha(SHADOW_ALPHA)
      .setDepth(Depth.GROUND_DECORATION);
    heroine.setDepth(feet).play(animationKey(Activity.IDLE, Direction.DOWN));
  }

  setUpCamera(world) {
    const camera = this.cameras.main;
    const { x, y } = toPixels(VIEW);
    const focus = { x: x - DRIFT.pixels };
    const { viewport } = this;
    const updateZoom = () =>
      camera.setZoom(resolveCameraZoom(this.scale, world, viewport.minZoom));

    camera.setBounds(0, 0, world.width, world.height).fadeIn(FADE_MS);
    updateZoom();
    this.tweens.add({
      targets: focus,
      x: x + DRIFT.pixels,
      duration: DRIFT.durationMs,
      ease: 'Sine.easeInOut',
      yoyo: true,
      repeat: -1,
      onUpdate: () => camera.centerOn(focus.x, y),
    });
    const stopWatching = viewport.onChange(updateZoom);
    this.scale.on(Phaser.Scale.Events.RESIZE, updateZoom);
    this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => {
      stopWatching();
      this.scale.off(Phaser.Scale.Events.RESIZE, updateZoom);
    });
  }

  async waitForTrip() {
    try {
      const trip = await this.chooseTrip();
      const { sceneKey, data } = chooseOpening(trip, this.store.state);
      this.scene.start(sceneKey, data);
    } catch (error) {
      console.error(error);
      this.status.show('Falha ao abrir a partida. Recarregue a página.');
    }
  }
}
