import Phaser from 'phaser';
import { resolveCameraZoom } from '../domain/cameraZoom.js';
import { createGameState } from '../domain/gameState.js';
import { NO_INTENT } from '../domain/movement.js';
import { TILE_SIZE } from '../domain/terrain.js';
import { createWorldMap } from '../domain/worldMap.js';
import { WORLD_ROWS } from '../domain/worldRows.js';
import { createFarming } from '../farming/createFarming.js';
import { createGameStore } from '../gameStore.js';
import { bindControls } from '../input/bindControls.js';
import { Player } from '../player/Player.js';
import { createVillage } from '../village/createVillage.js';
import { createAnnouncer } from './announcer.js';
import { createAmbience } from './ambience.js';
import { createPropSprites } from './propSprites.js';
import { SceneKey } from './sceneKeys.js';
import { createCollisionLayer, createTerrainLayers } from './terrainLayers.js';

const CAMERA_SMOOTHING = 0.15;
const CONTROLS_HINT = 'WASD ou setas: mover · 1 a 9: escolher item · Espaço ou E: usar e conversar';
const HINT_DURATION_MS = 9000;

export class FarmScene extends Phaser.Scene {
  constructor({ status, hud, createInput }) {
    super(SceneKey.FARM);
    this.status = status;
    this.hud = hud;
    this.createInput = createInput;
    this.player = null;
    this.farming = null;
    this.village = null;
  }

  create() {
    const result = createWorldMap(WORLD_ROWS);
    if (!result.ok) {
      this.status.show(result.error);
      return;
    }
    const { map } = result;
    const world = { width: map.columns * TILE_SIZE, height: map.rows * TILE_SIZE };
    createTerrainLayers(this, map);
    createPropSprites(this, map);
    createAmbience(this, map);

    const announcer = createAnnouncer(this.time, this.status);
    this.setUpGameplay(map, announcer);
    this.physics.world.setBounds(0, 0, world.width, world.height);
    this.physics.add.collider(this.player.sprite, createCollisionLayer(this, map));
    this.setUpCamera(world);
    announcer.announce(CONTROLS_HINT, HINT_DURATION_MS);
  }

  setUpGameplay(map, announcer) {
    const input = this.createInput(this);
    const store = createGameStore(createGameState());
    const readIntent = () => (this.village?.isTalking() ? NO_INTENT : input.readIntent());

    this.player = new Player(this, map.spawn, { readIntent });
    const shared = { map, player: this.player, announcer, store };
    this.farming = createFarming(this, { ...shared, hotbar: this.hud.hotbar });
    this.village = createVillage(this, { ...shared, hud: this.hud });
    bindControls(input, { farming: this.farming, village: this.village });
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
    this.village?.update();
  }
}
