import Phaser from 'phaser';
import { findRoomArea, resolveCameraFrame } from '../domain/cameraFrame.js';
import { resolveCameraZoom } from '../domain/cameraZoom.js';
import { resolveTripArrival } from '../domain/doors.js';
import { resolveInteraction } from '../domain/interaction.js';
import { NO_INTENT } from '../domain/movement.js';
import { REGIONS, createRegionMap } from '../domain/regions.js';
import { TILE_SIZE } from '../domain/terrain.js';
import { createExploration } from '../exploration/createExploration.js';
import { createFarming } from '../farming/createFarming.js';
import { createDialogs } from '../hud/dialogs.js';
import { bindControls } from '../input/bindControls.js';
import { Player } from '../player/Player.js';
import { createVillage } from '../village/createVillage.js';
import { describeInteraction } from '../world/describeInteraction.js';
import { createDoorsView } from '../world/doorsView.js';
import { performInteraction } from '../world/performInteraction.js';
import { createTravelGate } from '../world/travelGate.js';
import { createAmbience } from './ambience.js';
import { createAnnouncer } from './announcer.js';
import { createLightsView } from './lightsView.js';
import { createMotes } from './motes.js';
import { createPropSprites } from './propSprites.js';
import { createRegionGround } from './regionGround.js';
import { SceneKey } from './sceneKeys.js';
import { createCollisionLayer } from './terrainLayers.js';

const CAMERA_SMOOTHING = 0.12;
const FADE_MS = 280;
const NOTICE_DURATION_MS = 9000;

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
    this.exploration = null;
    this.dialogs = null;
    this.lights = null;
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
    const { welcome, isDark, ...region } = REGIONS[this.regionId];
    createRegionGround(this, map, region);
    const props = createPropSprites(this, map);
    createAmbience(this, map);
    createMotes(this, this.regionId, world);

    const announcer = createAnnouncer(this.time, this.status);
    this.setUpGameplay({ map, announcer, props }, trip);
    this.lights = createLightsView(this, { ...this.shared, world, props, isDark });
    this.physics.world.setBounds(0, 0, world.width, world.height);
    this.physics.add.collider(this.player.sprite, createCollisionLayer(this, map));
    this.setUpCamera(world, findRoomArea(map));
    const greeting = this.exploration.arrive() ? welcome : '';
    const notice = trip.notice ?? greeting;
    if (notice) announcer.announce(notice, NOTICE_DURATION_MS);
    this.events.once(Phaser.Scenes.Events.SHUTDOWN, announcer.clear);
  }

  setUpGameplay({ map, announcer, props }, trip) {
    const { regionId, store, hud } = this;
    const input = this.createInput(this);
    const readIntent = () => (this.isPlayerBusy() ? NO_INTENT : input.readIntent());
    const isBusy = () => this.isPlayerBusy();

    this.gate = createTravelGate({ regionId, map, onLeave: (next) => this.leave(next) });
    this.player = new Player(this, resolveTripArrival(regionId, map, trip), { readIntent });
    this.shared = { regionId, map, player: this.player, announcer, store, hud };
    this.farming = createFarming(this, { ...this.shared, hotbar: hud.hotbar });
    this.village = createVillage(this, { ...this.shared, isBusy });
    this.exploration = createExploration(this, { ...this.shared, props });
    this.doors = createDoorsView(this, this.shared);
    this.setUpControls(input);
  }

  setUpControls(input) {
    const { farming, gate, hud } = this;
    this.dialogs = createDialogs([this.village.session, this.exploration.session]);
    hud.panel.onChoose(this.dialogs.choose);
    bindControls(input, {
      farming,
      gate,
      dialogs: this.dialogs,
      interact: () => this.interact(),
    });
    this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => hud.prompt.render(null));
  }

  interact() {
    if (!this.isPlayerBusy()) performInteraction(this.findInteraction(), this);
  }

  findInteraction() {
    if (this.isPlayerBusy()) return null;
    return resolveInteraction(this.player.position, {
      villagers: this.village.villagers,
      doors: this.doors.doors,
      points: this.exploration.points,
      spots: this.exploration.spots,
    });
  }

  isPlayerBusy() {
    return this.gate.isLeaving() || (this.dialogs?.isOpen() ?? false);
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
    this.store.update({ location: { regionId: this.regionId, ...this.player.location } });
    this.farming.update(elapsedMs);
    const interaction = this.findInteraction();
    this.village.update(elapsedMs, this.village.talkingTo ?? interaction?.npcId ?? null);
    this.doors.update(interaction);
    this.exploration.update(elapsedMs, interaction);
    this.lights.update();
    this.renderPrompt(interaction);
    this.gate.check(this.player.tile);
  }

  renderPrompt(interaction) {
    const text = describeInteraction(interaction);
    this.hud.prompt.render(text && { text, onPress: () => this.interact() });
  }
}
