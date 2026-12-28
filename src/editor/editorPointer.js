import Phaser from 'phaser';
import { toTile } from '../domain/tapTarget.js';
import { isSameTile } from '../domain/tiles.js';
import { isMapPress } from '../world/mapPress.js';

const TAP_SLOP = 12;
const { POINTER_MOVE, POINTER_UP } = Phaser.Input.Events;

export const bindEditorPointer = (scene, session) => {
  let pointed = null;
  const tileAt = ({ x, y }) => toTile(scene.cameras.main.getWorldPoint(x, y));

  const hover = (pointer) => {
    if (!session.isOpen()) return;
    const tile = tileAt(pointer);
    if (pointed !== null && isSameTile(pointed, tile)) return;
    pointed = tile;
    session.point(tile);
  };

  const press = (pointer) => {
    if (!session.isOpen() || !isMapPress(pointer) || pointer.getDistance() > TAP_SLOP) return;
    session.press(tileAt(pointer));
  };

  scene.input.on(POINTER_MOVE, hover);
  scene.input.on(POINTER_UP, press);
};
