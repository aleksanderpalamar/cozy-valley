import Phaser from 'phaser';
import { resolveCameraZoom } from '../domain/cameraZoom.js';
import { FARM_ROWS } from '../domain/farmRows.js';
import { TILE_SIZE } from '../domain/terrain.js';
import { createWorldMap } from '../domain/worldMap.js';
import { createFarming } from '../farming/createFarming.js';
import { Player } from '../player/Player.js';
import { createAnnouncer } from './announcer.js';
import { createAmbience } from './ambience.js';
import { createPropSprites } from './propSprites.js';
import { SceneKey } from './sceneKeys.js';
import { createCollisionLayer, createTerrainLayers } from './terrainLayers.js';

const CAMERA_SMOOTHING = 0.15;
const CONTROLS_HINT = 'WASD ou setas: mover · 1 a 9: escolher item · Espaço ou E: usar';
const HINT_DURATION_MS = 9000;

export class FarmScene extends Phaser.Scene {
  constructor({ status, hotbar, createInput }) {
    super(SceneKey.FARM);
    this.status = status;
    this.hotbar = hotbar;
    this.createInput = createInput;
    this.player = null;
    this.farming = null;
  }

  create() {
    const result = createWorldMap(FARM_ROWS);
    if (!result.ok) {
      this.status.show(result.error);
      return;
    }
    const { map } = result;
    const world = { width: map.columns * TILE_SIZE, height: map.rows * TILE_SIZE };
    createTerrainLayers(this, map);
    createPropSprites(this, map);
    createAmbience(this, map);

    const input = this.createInput(this);
    const announcer = createAnnouncer(this.time, this.status);

    this.player = new Player(this, map.spawn, input);
    this.farming = createFarming(this, {
      map,
      player: this.player,
      input,
      hotbar: this.hotbar,
      announcer,
    });
    this.physics.world.setBounds(0, 0, world.width, world.height);
    this.physics.add.collider(this.player.sprite, createCollisionLayer(this, map));
    this.setUpCamera(world);
    announcer.announce(CONTROLS_HINT, HINT_DURATION_MS);
  }

  setUpCamera(world) {
    const camera = this.cameras.main;
    const updateZoom = () => camera.setZoom(resolveCameraZoom(this.scale, world));

    camera.setBounds(0, 0, world.width, world.height);
    camera.startFollow(this.player.sprite, true, CAMERA_SMOOTHING, CAMERA_SMOOTHING);
    updateZoom();
    this.scale.on(Phaser.Scale.Events.RESIZE, updateZoom);
    this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => {
      this.scale.off(Phaser.Scale.Events.RESIZE, updateZoom);
    });
  }

  update(_time, elapsedMs) {
    this.player?.update();
    this.farming?.update(elapsedMs);
  }
}
