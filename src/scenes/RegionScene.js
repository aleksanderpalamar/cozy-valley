import Phaser from 'phaser';
import { resolveTripArrival } from '../domain/doors.js';
import { NO_INTENT } from '../domain/movement.js';
import { resolvePace } from '../domain/pace.js';
import { livingMapOf } from '../domain/home/homeMap.js';
import { REGIONS } from '../domain/regions.js';
import { RegionId } from '../domain/regionIds.js';
import { stepAside } from '../domain/stepAside.js';
import { restUntil } from '../domain/rest.js';
import { strainWalk } from '../domain/stamina.js';
import { TILE_SIZE } from '../domain/terrain.js';
import { toGameTime } from '../domain/time/clock.js';
import { createCueFollower } from '../audio/createCueFollower.js';
import { cueOfLine } from '../domain/soundscape/fishingCues.js';
import { adaptNotice } from '../controls/controlsMessages.js';
import { bindControls } from '../input/bindControls.js';
import { Player } from '../player/Player.js';
import { greetWaking } from '../rest/restSession.js';
import { createInteractions } from '../world/createInteractions.js';
import { createLandscape } from '../world/landscape.js';
import { createTravelGate } from '../world/travelGate.js';
import { bindWorldTaps } from '../world/worldTaps.js';
import { createAmbience } from './ambience.js';
import { createAnnouncer } from './announcer.js';
import { createCanopyFade } from '../forest/canopyFade.js';
import { createCanopyShade } from '../forest/canopyShade.js';
import { createAttire } from './attire.js';
import { createGameplay } from './createGameplay.js';
import { createMotes } from './motes.js';
import { createPropSprites } from './propSprites.js';
import { FADE_MS, setUpRegionCamera } from './regionCamera.js';
import { createRegionGround } from './regionGround.js';
import { createRegionLight } from './regionLight.js';
import { createRegionHud } from './regionHud.js';
import { SceneKey } from './sceneKeys.js';
import { createCollisionLayer } from './terrainLayers.js';
import { createWeatherView } from './weather/weatherView.js';

const NOTICE_DURATION_MS = 9000;

const chooseScene = ({ regionId, doorId, resumeAt, rest }) => {
  if (rest) return SceneKey.REST;
  return doorId || resumeAt ? regionId : SceneKey.TRAVEL;
};

export class RegionScene extends Phaser.Scene {
  constructor(regionId, services) {
    super(regionId);
    this.regionId = regionId;
    Object.assign(this, services);
  }

  init() {
    this.player = null;
    this.gameplay = null;
    this.interactions = null;
    this.regionHud = null;
    this.landscape = null;
    this.light = null;
    this.attire = null;
    this.weather = null;
    this.canopy = null;
    this.gate = null;
    this.followFishing = null;
    this.readCursorIntent = null;
  }

  create(plan) {
    const trip = plan.rest ? this.wakeUp(plan.rest) : plan;
    const { regionId, store } = this;
    const map = livingMapOf(store.state, regionId);
    const world = { width: map.columns * TILE_SIZE, height: map.rows * TILE_SIZE };
    const { welcome, isDark, ...region } = REGIONS[regionId];
    this.buildingId = trip.buildingId ?? trip.resumeAt?.buildingId ?? null;
    this.landscape = createLandscape({ regionId, map, store });
    this.attire = createAttire(this, { regionId, store });
    createRegionGround(this, map, region, this.attire);
    const props = createPropSprites(this, this.landscape.current, this.attire);
    createAmbience(this, map);
    createMotes(this, regionId, world);
    createCanopyShade(this, map);
    this.canopy = createCanopyFade({ map, props });

    const announcer = createAnnouncer(this.time, this.status);
    const context = this.setUpGameplay({ map, announcer, props }, trip);
    const scenery = { ...context, world, isDark };
    const { gameplay, lighting, effects } = this;
    this.light = createRegionLight(this, { ...scenery, interior: region.interior, gameplay, lighting, effects });
    this.weather = createWeatherView(this, { ...scenery, effects: this.effects });
    this.setUpPhysics(world, props);
    setUpRegionCamera(this, { map, world, sprite: this.player.sprite, viewport: this.viewport });
    const greeting = this.gameplay.exploration.arrive() ? welcome : '';
    const notice = adaptNotice(trip.notice, this.controls.isTouch) ?? greeting;
    if (notice) announcer.announce(notice, NOTICE_DURATION_MS);
    this.events.once(Phaser.Scenes.Events.SHUTDOWN, announcer.clear);
  }

  setUpGameplay({ map, announcer, props }, trip) {
    const { regionId, buildingId, landscape, store, hud, controls, attire, soundEvents, effects: visualEffects, performance } = this;
    const input = this.createInput(this);
    const readIntent = () => (this.gameplay.isBusy() ? NO_INTENT : input.readIntent());
    this.readCursorIntent = input.readIntent;
    const arrival = resolveTripArrival(regionId, landscape.current, trip);

    this.gate = createTravelGate({ regionId, map, onLeave: (next) => this.leave(next) });
    this.player = new Player(this, arrival, {
      readIntent,
      readPace: () => resolvePace(store.state),
    });
    const { player, gate } = this;
    const onRest = (rest) => gate.leaveTo({ regionId, rest });
    const onHomeGrown = () => {
      if (regionId === RegionId.HOME) gate.leaveTo({ regionId, resumeAt: store.state.location });
    };
    const world = { regionId, buildingId, map, landscape, attire };
    const context = { ...world, player, gate, announcer, store, hud, controls, props, soundEvents, visualEffects, performance, onRest, onHomeGrown };
    this.gameplay = createGameplay(this, context);
    this.followFishing = createCueFollower(cueOfLine, this.soundEvents.announce);
    this.interactions = createInteractions({ player, gameplay: this.gameplay });
    const { gameplay, interactions } = this;
    this.regionHud = createRegionHud(this, { ...context, gameplay, interactions });
    bindControls(input, { ...gameplay, interact: interactions.interact });
    bindWorldTaps(this, { ...context, gameplay, interactions });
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
      this.makeRoom(current);
    });
  }

  makeRoom(current) {
    const place = stepAside(current, this.player.location);
    if (place !== null) this.player.moveTo(place);
  }

  leave(trip) {
    const camera = this.cameras.main;
    const sceneKey = chooseScene(trip);
    camera.once(Phaser.Cameras.Scene2D.Events.FADE_OUT_COMPLETE, () =>
      this.scene.start(sceneKey, trip),
    );
    camera.fadeOut(FADE_MS);
  }

  wakeUp(rest) {
    const { regionId, store } = this;
    store.update(restUntil(store.state, rest.wakesAt));
    return { regionId, resumeAt: store.state.location, notice: greetWaking(rest, store.state.protagonist) };
  }

  saveLocation() {
    const { regionId, buildingId, player } = this;
    const place = buildingId === null ? { regionId } : { regionId, buildingId };
    this.store.update({ location: { ...place, ...player.location } });
  }

  tireFromWalking(elapsedMs) {
    const { player, store } = this;
    if (player.isWalking) store.update(strainWalk(store.state, toGameTime(elapsedMs)));
  }

  update(_time, frameMs) {
    if (!this.player) return;
    const { farming, village, exploration, fishing, editor, homestead, doors, caveGuide, legends, festival, fatigue } =
      this.gameplay;
    const { elapsedMs } = this.timekeeper;
    this.player.update();
    this.saveLocation();
    this.tireFromWalking(elapsedMs);
    this.landscape.refresh();
    farming.update();
    fishing.update(frameMs);
    this.followFishing(fishing.session.line);
    editor.update(this.readCursorIntent(), frameMs);
    homestead.update();
    const interaction = this.interactions.find();
    village.update(elapsedMs, village.talkingTo ?? interaction?.npcId ?? null);
    doors.update(interaction);
    exploration.update(interaction);
    legends.update(interaction);
    festival.update();
    fatigue.update();
    caveGuide.update();
    this.attire.update();
    this.canopy.update(this.player.position, frameMs);
    this.weather.update();
    this.light.update(frameMs);
    this.regionHud.render(interaction);
    this.gate.check(this.player.tile);
  }
}
