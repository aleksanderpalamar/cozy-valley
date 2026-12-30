import Phaser from 'phaser';
import { checkDescent } from '../domain/sea/depthRules.js';
import { createTravelGate } from '../world/travelGate.js';
import { FADE_MS } from './regionCamera.js';
import { SceneKey } from './sceneKeys.js';

const chooseScene = ({ regionId, doorId, resumeAt, rest }) => {
  if (rest) return SceneKey.REST;
  return doorId || resumeAt ? regionId : SceneKey.TRAVEL;
};

export const fadeInto = (scene, trip) => {
  const camera = scene.cameras.main;
  const sceneKey = chooseScene(trip);
  camera.once(Phaser.Cameras.Scene2D.Events.FADE_OUT_COMPLETE, () => scene.scene.start(sceneKey, trip));
  camera.fadeOut(FADE_MS);
};

export const createRegionGate = (scene, { regionId, map, store }) =>
  createTravelGate({
    regionId,
    map,
    onLeave: (trip) => scene.leave(trip),
    checkTrip: (trip) => checkDescent(store.state, trip.regionId),
    onRefuse: (check) => scene.gameplay.sea.refuse(check),
  });
