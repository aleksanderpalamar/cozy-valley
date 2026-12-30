import { TILE_SIZE } from '../domain/terrain.js';
import { Depth } from '../scenes/depth.js';

const HULL = Object.freeze({ tint: 0x0d2740, alpha: 0.42, lift: 78, half: 9, reach: 30 });
const ROPE = Object.freeze({ color: 0xdcc096, alpha: 0.75, every: 4, length: 3 });
const SWAY = 1.4;
const NO_SHADOW = Object.freeze({ update: () => {} });

const isInside = ({ x, y }, { columns, rows }) =>
  x > -2 * TILE_SIZE && y > -2 * TILE_SIZE && x < (columns + 2) * TILE_SIZE && y < (rows + 8) * TILE_SIZE;

const drawRope = (scene, { x, y }) => {
  const rope = scene.add.graphics({ x, y }).setDepth(y);
  rope.fillStyle(ROPE.color, ROPE.alpha);
  for (let up = 0; up < HULL.lift; up += ROPE.every) {
    rope.fillRect(Math.round(Math.sin(up / 14) * 2), -up, 1, ROPE.length);
  }
};

const drawHull = (scene) => {
  const hull = scene.add.graphics().setDepth(Depth.CLOUD_SHADOW).setAlpha(HULL.alpha);
  hull.fillStyle(HULL.tint);
  for (let down = -HULL.half; down <= HULL.half; down += 1) {
    const reach = Math.round(HULL.reach * Math.sqrt(1 - Math.abs(down) / (HULL.half + 1)));
    hull.fillRect(-reach, down, reach * 2, 1);
  }
  return hull;
};

export const createHullShadow = (scene, { spot, map, visualEffects }) => {
  if (!isInside(spot, map)) return NO_SHADOW;
  drawRope(scene, spot);
  const hull = drawHull(scene);
  let time = 0;
  return {
    update(seconds) {
      time += visualEffects.isReduced ? 0 : seconds;
      hull.setPosition(spot.x + Math.sin(time * 0.8) * SWAY, spot.y - HULL.lift + Math.sin(time * 1.3));
    },
  };
};
