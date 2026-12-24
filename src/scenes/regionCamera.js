import Phaser from 'phaser';
import { findRoomArea, resolveCameraFrame } from '../domain/cameraFrame.js';
import { resolveCameraZoom } from '../domain/cameraZoom.js';

const CAMERA_SMOOTHING = 0.12;

export const FADE_MS = 280;

export const setUpRegionCamera = (scene, { map, world, sprite }) => {
  const camera = scene.cameras.main;
  const area = findRoomArea(map);
  const updateFrame = () => {
    const zoom = resolveCameraZoom(scene.scale, world);
    const view = { width: scene.scale.width / zoom, height: scene.scale.height / zoom };
    const { x, y, width, height } = resolveCameraFrame(area, view);
    camera.setZoom(zoom).setBounds(x, y, width, height);
  };

  camera.startFollow(sprite, true, CAMERA_SMOOTHING, CAMERA_SMOOTHING);
  updateFrame();
  camera.centerOn(sprite.x, sprite.y);
  camera.fadeIn(FADE_MS);
  scene.scale.on(Phaser.Scale.Events.RESIZE, updateFrame);
  scene.events.once(Phaser.Scenes.Events.SHUTDOWN, () => {
    scene.scale.off(Phaser.Scale.Events.RESIZE, updateFrame);
  });
};
