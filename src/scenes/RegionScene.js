import Phaser from 'phaser';
import { resolveCameraZoom } from '../domain/cameraZoom.js';
import { NO_INTENT } from '../domain/movement.js';
import { REGIONS, resolveArrival } from '../domain/regions.js';
import { TILE_SIZE } from '../domain/terrain.js';
import { createWorldMap } from '../domain/worldMap.js';
import { createFarming } from '../farming/createFarming.js';
import { bindControls } from '../input/bindControls.js';
import { Player } from '../player/Player.js';
import { createVillage } from '../village/createVillage.js';
import { createTravelGate } from '../world/travelGate.js';
import { createAmbience } from './ambience.js';
import { createAnnouncer } from './announcer.js';
import { createPropSprites } from './propSprites.js';
import { SceneKey } from './sceneKeys.js';
import { createCollisionLayer, createTerrainLayers } from './terrainLayers.js';

const CAMERA_SMOOTHING = 0.12;
const FADE_MS = 280;
const CONTROLS_HINT = 'WASD ou setas: mover · 1 a 9: escolher item · Espaço ou E: usar e conversar';
const HINT_DURATION_MS = 9000;

export class RegionScene extends Phaser.Scene {
  constructor(regionId, { status, hud, store, createInput }) {
    super(regionId);
    this.regionId = regionId;
    this.status = status;
    this.hud = hud;
    this.store = store;
    this.createInput = createInput;
  }

  init() {
    this.player = null;
    this.farming = null;
    this.village = null;
    this.gate = null;
  }

  create({ exitId = null }) {
    const result = createWorldMap(REGIONS[this.regionId].rows);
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
    this.setUpGameplay(map, announcer, exitId);
    this.physics.world.setBounds(0, 0, world.width, world.height);
    this.physics.add.collider(this.player.sprite, createCollisionLayer(this, map));
    this.setUpCamera(world);
    if (exitId === null) announcer.announce(CONTROLS_HINT, HINT_DURATION_MS);
    this.events.once(Phaser.Scenes.Events.SHUTDOWN, announcer.clear);
  }

  setUpGameplay(map, announcer, exitId) {
    const { regionId, store, hud } = this;
    const input = this.createInput(this);
    const readIntent = () => (this.isPlayerBusy() ? NO_INTENT : input.readIntent());

    this.gate = createTravelGate({ regionId, map, onLeave: (trip) => this.leave(trip) });
    this.player = new Player(this, resolveArrival(map, exitId), { readIntent });
    const shared = { map, player: this.player, announcer, store };
    this.farming = createFarming(this, { ...shared, hotbar: hud.hotbar });
    this.village = createVillage(this, { ...shared, hud, npcIds: REGIONS[regionId].npcIds });
    bindControls(input, { farming: this.farming, village: this.village });
  }

  isPlayerBusy() {
    return this.gate.isLeaving() || this.village.isTalking();
  }

  leave(trip) {
    const camera = this.cameras.main;
    camera.once(Phaser.Cameras.Scene2D.Events.FADE_OUT_COMPLETE, () =>
      this.scene.start(SceneKey.TRAVEL, trip),
    );
    camera.fadeOut(FADE_MS);
  }

  setUpCamera(world) {
    const camera = this.cameras.main;
    const updateZoom = () => camera.setZoom(resolveCameraZoom(this.scale, world));

    camera.setBounds(0, 0, world.width, world.height);
    camera.startFollow(this.player.sprite, true, CAMERA_SMOOTHING, CAMERA_SMOOTHING);
    updateZoom();
    camera.centerOn(this.player.sprite.x, this.player.sprite.y);
    camera.fadeIn(FADE_MS);
    this.scale.on(Phaser.Scale.Events.RESIZE, updateZoom);
    this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => {
      this.scale.off(Phaser.Scale.Events.RESIZE, updateZoom);
    });
  }

  update(_time, elapsedMs) {
    if (!this.player) return;
    this.player.update();
    this.farming.update(elapsedMs);
    this.village.update(elapsedMs);
    this.gate.check(this.player.tile);
  }
}
