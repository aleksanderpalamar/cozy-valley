import { TextureKey } from '../assets.js';
import { Direction } from '../domain/direction.js';
import { RegionId } from '../domain/regionIds.js';
import { PIER_REGION, PIER_STEPS, feetSpotOf, isSubmerged, toSeabed } from '../domain/sea/seaPlaces.js';
import { boatPlaceOf } from '../domain/sea/voyage.js';
import { SoundCue } from '../domain/soundscape/soundCues.js';
import { BOAT_FRAME, PULL_STROKE, REST_STROKE, STROKES, boatFrameName } from './art/boatSheet.js';
import { LAYER_ORDER, RIDER_DROP } from './boatLayers.js';
import { createHullShadow } from './hullShadow.js';
import { createWake } from './wake.js';

const WATER_LINE = 48;
const BESIDE_PIER = Object.freeze({ x: PIER_STEPS.BOAT.x, y: PIER_STEPS.BOAT.y + 15 });
const STROKE_SECONDS = 0.3;
const LEANS = Object.freeze([1, 0, -1, 0]);
const AHEAD = Object.freeze({ [Direction.RIGHT]: 1, [Direction.LEFT]: -1, [Direction.UP]: 0, [Direction.DOWN]: 0 });
const BOB = Object.freeze({ speed: 1.7, height: 1.2 });
const NO_BOAT = Object.freeze({ update: () => {} });

const createHull = (scene) => {
  const createLayer = (layer) =>
    scene.add
      .image(0, 0, TextureKey.ROWBOAT, boatFrameName(Direction.RIGHT, layer, REST_STROKE))
      .setOrigin(0.5, WATER_LINE / BOAT_FRAME.height);
  const layers = Object.entries(LAYER_ORDER).map(([layer, order]) => ({
    layer,
    order,
    image: createLayer(layer),
  }));

  return ({ x, y, facing, stroke, bob }) =>
    layers.forEach(({ layer, order, image }) => {
      const isLeft = facing === Direction.LEFT;
      image
        .setFrame(boatFrameName(isLeft ? Direction.RIGHT : facing, layer, stroke))
        .setFlipX(isLeft)
        .setPosition(Math.round(x), Math.round(y + bob))
        .setDepth(y + order);
    });
};

const createMooredBoat = (scene, { regionId, store, visualEffects }) => {
  const draw = createHull(scene);
  let time = 0;
  return {
    update(seconds) {
      time += visualEffects.isReduced ? 0 : seconds;
      const place = boatPlaceOf(store.state.sea);
      const spot = regionId === PIER_REGION ? BESIDE_PIER : feetSpotOf(place);
      const facing = regionId === PIER_REGION ? Direction.RIGHT : place.facing;
      draw({ ...spot, facing, stroke: REST_STROKE, bob: Math.sin(time * BOB.speed) * BOB.height });
    },
  };
};

const createRowedBoat = (scene, { player, visualEffects, soundEvents }) => {
  const draw = createHull(scene);
  const wake = createWake(scene, visualEffects);
  let time = 0;
  let rowed = 0;

  const hullSpot = () => ({ x: player.position.x, y: player.position.y + RIDER_DROP });

  const pull = () => {
    soundEvents.announce(SoundCue.OAR_STROKE);
    wake.splashOars(hullSpot(), player.facing, PULL_STROKE);
  };

  const row = (seconds) => {
    if (!player.isWalking) {
      rowed = 0;
      return REST_STROKE;
    }
    const before = Math.floor(rowed / STROKE_SECONDS);
    rowed += seconds;
    const count = Math.floor(rowed / STROKE_SECONDS);
    const stroke = count % STROKES.length;
    if (count !== before && stroke === PULL_STROKE) pull();
    return stroke;
  };

  const place = ({ stroke, bob }) => {
    const { sprite, facing } = player;
    const lean = player.isWalking ? LEANS[stroke] * AHEAD[facing] : 0;
    draw({ ...hullSpot(), facing, stroke, bob });
    sprite.setDisplayOrigin(sprite.width / 2 - lean, sprite.height / 2 - Math.round(bob));
  };

  return {
    update(seconds) {
      time += visualEffects.isReduced ? 0 : seconds;
      place({ stroke: row(seconds), bob: Math.sin(time * BOB.speed) * BOB.height });
      wake.follow(player, seconds);
    },
  };
};

export const createBoatView = (scene, context) => {
  const { regionId, store } = context;
  if (isSubmerged(regionId)) {
    return createHullShadow(scene, { spot: feetSpotOf(toSeabed(regionId, boatPlaceOf(store.state.sea))), ...context });
  }
  if (regionId === PIER_REGION) return createMooredBoat(scene, context);
  if (regionId !== RegionId.OPEN_SEA) return NO_BOAT;
  return store.state.sea.isAboard ? createRowedBoat(scene, context) : createMooredBoat(scene, context);
};
