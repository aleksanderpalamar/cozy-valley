import Phaser from 'phaser';
import { resolveCameraZoom } from '../domain/cameraZoom.js';
import { FARM_ROWS } from '../domain/farmRows.js';
import { TILE_SIZE } from '../domain/tiles.js';
import { createWorldMap } from '../domain/worldMap.js';
import { Player } from '../player/Player.js';
import { SceneKey } from './sceneKeys.js';
import { createWorldLayers } from './worldLayers.js';

const CAMERA_SMOOTHING = 0.15;
const CONTROLS_HINT = 'Mova-se com WASD ou as setas';

export class FarmScene extends Phaser.Scene {
  constructor({ status, createInput }) {
    super(SceneKey.FARM);
    this.status = status;
    this.createInput = createInput;
    this.player = null;
  }

  create() {
    const result = createWorldMap(FARM_ROWS);
    if (!result.ok) {
      this.status.show(result.error);
      return;
    }
    const { map } = result;
    const world = { width: map.columns * TILE_SIZE, height: map.rows * TILE_SIZE };
    const { ground } = createWorldLayers(this, map);

    this.player = new Player(this, map.spawn, this.createInput(this));
    this.physics.world.setBounds(0, 0, world.width, world.height);
    this.physics.add.collider(this.player.sprite, ground);
    this.setUpCamera(world);
    this.status.show(CONTROLS_HINT);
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

  update() {
    this.player?.update();
  }
}
