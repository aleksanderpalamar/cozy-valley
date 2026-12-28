import Phaser from 'phaser';
import { findRoomArea, resolveCameraFrame } from '../domain/cameraFrame.js';
import { resolveCameraZoom } from '../domain/cameraZoom.js';

const CAMERA_SMOOTHING = 0.12;

export const FADE_MS = 280;

export const followClosely = (camera, target, smoothing = CAMERA_SMOOTHING) => {
  const { x, y } = camera.followOffset;
  camera.startFollow(target, true, smoothing, smoothing, x, y);
};

const extendDown = (area, inset) => ({ ...area, height: area.height + inset });

export const setUpRegionCamera = (scene, { map, world, sprite, viewport }) => {
  const camera = scene.cameras.main;
  const area = findRoomArea(map);
  const updateFrame = () => {
    const zoom = resolveCameraZoom(scene.scale, world, viewport.minZoom);
    const view = { width: scene.scale.width / zoom, height: scene.scale.height / zoom };
    const inset = viewport.bottomInset / zoom;
    const { x, y, width, height } = resolveCameraFrame(extendDown(area, inset), view);
    camera.setZoom(zoom).setBounds(x, y, width, height).setFollowOffset(0, -inset / 2);
  };

  camera.startFollow(sprite, true, CAMERA_SMOOTHING, CAMERA_SMOOTHING);
  updateFrame();
  camera.centerOn(sprite.x, sprite.y - camera.followOffset.y);
  camera.fadeIn(FADE_MS);
  const stopWatching = viewport.onChange(updateFrame);
  scene.scale.on(Phaser.Scale.Events.RESIZE, updateFrame);
  scene.events.once(Phaser.Scenes.Events.SHUTDOWN, () => {
    stopWatching();
    scene.scale.off(Phaser.Scale.Events.RESIZE, updateFrame);
  });
};
