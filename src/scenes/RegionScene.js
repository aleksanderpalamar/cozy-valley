import Phaser from 'phaser';
import { resolveTripArrival } from '../domain/doors.js';
import { resolveInteraction } from '../domain/interaction.js';
import { NO_INTENT } from '../domain/movement.js';
import { REGIONS, createRegionMap } from '../domain/regions.js';
import { TILE_SIZE } from '../domain/terrain.js';
import { bindControls } from '../input/bindControls.js';
import { Player } from '../player/Player.js';
import { describeInteraction } from '../world/describeInteraction.js';
import { createLandscape } from '../world/landscape.js';
import { performInteraction } from '../world/performInteraction.js';
import { createTravelGate } from '../world/travelGate.js';
import { createAmbience } from './ambience.js';
import { createAnnouncer } from './announcer.js';
import { createGameplay } from './createGameplay.js';
import { createLightsView } from './lightsView.js';
import { createMotes } from './motes.js';
import { createPropSprites } from './propSprites.js';
import { FADE_MS, setUpRegionCamera } from './regionCamera.js';
import { createRegionGround } from './regionGround.js';
import { SceneKey } from './sceneKeys.js';
import { createCollisionLayer } from './terrainLayers.js';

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
    this.gameplay = null;
    this.landscape = null;
    this.lights = null;
    this.gate = null;
  }

  create(trip) {
    const result = createRegionMap(this.regionId);
    if (!result.ok) {
      this.status.show(result.error);
      return;
    }
    const { map } = result;
    const { regionId, store } = this;
    const world = { width: map.columns * TILE_SIZE, height: map.rows * TILE_SIZE };
    const { welcome, isDark, ...region } = REGIONS[regionId];
    this.buildingId = trip.buildingId ?? trip.resumeAt?.buildingId ?? null;
    this.landscape = createLandscape({ regionId, map, store });
    createRegionGround(this, map, region);
    const props = createPropSprites(this, this.landscape.current);
    createAmbience(this, map);
    createMotes(this, regionId, world);

    const announcer = createAnnouncer(this.time, this.status);
    const context = this.setUpGameplay({ map, announcer, props }, trip);
    this.lights = createLightsView(this, { ...context, world, isDark });
    this.setUpPhysics(world, props);
    setUpRegionCamera(this, { map, world, sprite: this.player.sprite });
    const greeting = this.gameplay.exploration.arrive() ? welcome : '';
    const notice = trip.notice ?? greeting;
    if (notice) announcer.announce(notice, NOTICE_DURATION_MS);
    this.events.once(Phaser.Scenes.Events.SHUTDOWN, announcer.clear);
  }

  setUpGameplay({ map, announcer, props }, trip) {
    const { regionId, buildingId, landscape, store, hud } = this;
    const input = this.createInput(this);
    const readIntent = () => (this.gameplay.isBusy() ? NO_INTENT : input.readIntent());
    const arrival = resolveTripArrival(regionId, landscape.current, trip);

    this.gate = createTravelGate({ regionId, map, onLeave: (next) => this.leave(next) });
    this.player = new Player(this, arrival, { readIntent });
    const { player, gate } = this;
    const world = { regionId, buildingId, map, landscape };
    const context = { ...world, player, gate, announcer, store, hud, props };
    this.gameplay = createGameplay(this, context);
    bindControls(input, { ...this.gameplay, interact: () => this.interact() });
    this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => hud.prompt.render(null));
    return context;
  }

  setUpPhysics(world, props) {
    const collision = createCollisionLayer(this, this.landscape.current);
    this.physics.world.setBounds(0, 0, world.width, world.height);
    this.physics.add.collider(this.player.sprite, collision.layer);
    this.landscape.onChange((current) => {
      collision.sync(current);
      props.sync(current);
      this.gameplay.doors.sync(current);
    });
  }

  interact() {
    const { building, isBusy } = this.gameplay;
    if (isBusy()) return;
    if (building.isActive()) building.confirm();
    else performInteraction(this.findInteraction(), this.gameplay);
  }

  findInteraction() {
    const { village, doors, exploration, homestead, building, isBusy } = this.gameplay;
    if (isBusy() || building.isActive()) return null;
    return resolveInteraction(this.player.position, {
      villagers: village.villagers,
      doors: doors.doors,
      points: exploration.points,
      spots: exploration.spots,
      fixtures: homestead.fixtures,
      animals: homestead.animals,
    });
  }

  leave(trip) {
    const camera = this.cameras.main;
    const sceneKey = trip.doorId ? trip.regionId : SceneKey.TRAVEL;
    camera.once(Phaser.Cameras.Scene2D.Events.FADE_OUT_COMPLETE, () =>
      this.scene.start(sceneKey, trip),
    );
    camera.fadeOut(FADE_MS);
  }

  saveLocation() {
    const { regionId, buildingId, player } = this;
    const place = buildingId === null ? { regionId } : { regionId, buildingId };
    this.store.update({ location: { ...place, ...player.location } });
  }

  update(_time, elapsedMs) {
    if (!this.player) return;
    const { farming, village, exploration, fishing, building, homestead, doors } = this.gameplay;
    this.player.update();
    this.saveLocation();
    this.landscape.update(elapsedMs, this.player.tiles);
    farming.update(elapsedMs);
    fishing.update(elapsedMs);
    building.update();
    homestead.update();
    const interaction = this.findInteraction();
    village.update(elapsedMs, village.talkingTo ?? interaction?.npcId ?? null);
    doors.update(interaction);
    exploration.update(elapsedMs, interaction);
    this.lights.update();
    this.renderPrompt(interaction);
    this.gate.check(this.player.tile);
  }

  renderPrompt(interaction) {
    const { fishing, building, dialogs } = this.gameplay;
    const text = fishing.prompt ?? building.prompt ?? describeInteraction(interaction);
    const onPress = () => (dialogs.isOpen() ? dialogs.confirm() : this.interact());
    this.hud.prompt.render(text && { text, onPress });
  }
}
