import Phaser from 'phaser';
import { findRoomArea, resolveCameraFrame } from '../domain/cameraFrame.js';
import { resolveCameraZoom } from '../domain/cameraZoom.js';
import { resolveTripArrival } from '../domain/doors.js';
import { resolveInteraction } from '../domain/interaction.js';
import { NO_INTENT } from '../domain/movement.js';
import { REGIONS, createRegionMap } from '../domain/regions.js';
import { TILE_SIZE } from '../domain/terrain.js';
import { createFarming } from '../farming/createFarming.js';
import { bindControls } from '../input/bindControls.js';
import { Player } from '../player/Player.js';
import { createVillage } from '../village/createVillage.js';
import { createDoorsView } from '../world/doorsView.js';
import { createTravelGate } from '../world/travelGate.js';
import { createAmbience } from './ambience.js';
import { createAnnouncer } from './announcer.js';
import { createPropSprites } from './propSprites.js';
import { createRegionGround } from './regionGround.js';
import { SceneKey } from './sceneKeys.js';
import { createCollisionLayer } from './terrainLayers.js';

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
    this.doors = null;
    this.gate = null;
  }

  create(trip) {
    const result = createRegionMap(this.regionId);
    if (!result.ok) {
      this.status.show(result.error);
      return;
    }
    const { map } = result;
    const world = { width: map.columns * TILE_SIZE, height: map.rows * TILE_SIZE };
    createRegionGround(this, map, REGIONS[this.regionId]);
    createPropSprites(this, map);
    createAmbience(this, map);

    const announcer = createAnnouncer(this.time, this.status);
    this.setUpGameplay(map, announcer, trip);
    this.physics.world.setBounds(0, 0, world.width, world.height);
    this.physics.add.collider(this.player.sprite, createCollisionLayer(this, map));
    this.setUpCamera(world, findRoomArea(map));
    if (!trip.regionId) announcer.announce(CONTROLS_HINT, HINT_DURATION_MS);
    this.events.once(Phaser.Scenes.Events.SHUTDOWN, announcer.clear);
  }

  setUpGameplay(map, announcer, trip) {
    const { regionId, store, hud } = this;
    const input = this.createInput(this);
    const readIntent = () => (this.isPlayerBusy() ? NO_INTENT : input.readIntent());
    const findInteraction = () => this.findInteraction();

    this.gate = createTravelGate({ regionId, map, onLeave: (next) => this.leave(next) });
    this.player = new Player(this, resolveTripArrival(regionId, map, trip), { readIntent });
    const shared = { map, player: this.player, announcer, store, gate: this.gate };
    this.farming = createFarming(this, { ...shared, hotbar: hud.hotbar });
    this.village = createVillage(this, { ...shared, hud, npcIds: REGIONS[regionId].npcIds });
    this.doors = createDoorsView(this, { ...shared, regionId, prompt: hud.prompt });
    bindControls(input, { ...this.controls, findInteraction });
  }

  get controls() {
    return { farming: this.farming, village: this.village, gate: this.gate };
  }

  findInteraction() {
    if (this.isPlayerBusy()) return null;
    return resolveInteraction(this.player.position, this.village.villagers, this.doors.doors);
  }

  isPlayerBusy() {
    return this.gate.isLeaving() || this.village.isTalking();
  }

  leave(trip) {
    const camera = this.cameras.main;
    const sceneKey = trip.doorId ? trip.regionId : SceneKey.TRAVEL;
    camera.once(Phaser.Cameras.Scene2D.Events.FADE_OUT_COMPLETE, () =>
      this.scene.start(sceneKey, trip),
    );
    camera.fadeOut(FADE_MS);
  }

  setUpCamera(world, area) {
    const camera = this.cameras.main;
    const updateFrame = () => {
      const zoom = resolveCameraZoom(this.scale, world);
      const view = { width: this.scale.width / zoom, height: this.scale.height / zoom };
      const { x, y, width, height } = resolveCameraFrame(area, view);
      camera.setZoom(zoom).setBounds(x, y, width, height);
    };

    camera.startFollow(this.player.sprite, true, CAMERA_SMOOTHING, CAMERA_SMOOTHING);
    updateFrame();
    camera.centerOn(this.player.sprite.x, this.player.sprite.y);
    camera.fadeIn(FADE_MS);
    this.scale.on(Phaser.Scale.Events.RESIZE, updateFrame);
    this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => {
      this.scale.off(Phaser.Scale.Events.RESIZE, updateFrame);
    });
  }

  update(_time, elapsedMs) {
    if (!this.player) return;
    this.player.update();
    this.farming.update(elapsedMs);
    const interaction = this.findInteraction();
    this.village.update(elapsedMs, this.village.talkingTo ?? interaction?.npcId ?? null);
    this.doors.update(interaction);
    this.gate.check(this.player.tile);
  }
}
