import { Direction } from '../domain/direction.js';
import { grain } from '../forest/art/sketch.js';
import { Depth } from '../scenes/depth.js';
import { createRipples } from '../water/ripples.js';
import { BOAT_BLADES } from './art/boatSheet.js';
import { RIDER_DROP } from './boatLayers.js';
import { EMPTY_TRAIL, listFoam, stepTrail } from './wakeTrail.js';

const SLOW = 14;
const FULL_SPEED = 90;
const FOAM = 0xffffff;
const STERN = Object.freeze({ side: 21, end: 6 });
const LAP = Object.freeze({ every: 2.6, size: 40, seconds: 2.4 });
const DRIP = Object.freeze({ size: 9, seconds: 0.8 });
const BOW = Object.freeze({
  [Direction.RIGHT]: Object.freeze({ x: 25, y: -5, dx: 1 }),
  [Direction.LEFT]: Object.freeze({ x: -25, y: -5, dx: -1 }),
  [Direction.DOWN]: Object.freeze({ x: 0, y: 1, dx: 0 }),
  [Direction.UP]: null,
});

const drawBow = (ink, hull, facing, time, strength) => {
  const bow = BOW[facing];
  if (bow === null) return;
  const step = Math.floor(time * 9);
  ink.fillStyle(FOAM, 0.55 + strength * 0.4);
  const count = Math.round(4 + strength * 8);
  for (let dot = 0; dot < count; dot += 1) {
    const share = dot / count;
    const jump = Math.round(grain(dot, step, 7) * 3 * strength);
    const across = bow.dx === 0 ? (share - 0.5) * 24 : -bow.dx * share * 13;
    ink.fillRect(Math.round(hull.x + bow.x + across), Math.round(hull.y + bow.y + (bow.dx === 0 ? 0 : share * 5)) - jump, 2, 1);
  }
};

export const createWake = (scene, visualEffects) => {
  const trailInk = scene.add.graphics().setDepth(Depth.WATER_EFFECTS);
  const bowInk = scene.add.graphics();
  const ripples = createRipples(scene, Depth.WATER_EFFECTS);
  let trail = EMPTY_TRAIL;
  let time = 0;
  let untilLap = 0;

  const drawTrail = () => {
    trailInk.clear();
    listFoam(trail).forEach(({ x, y, width, height, color, alpha }) =>
      trailInk.fillStyle(color, alpha).fillRect(x, y, width, height),
    );
  };

  const lap = (hull, seconds) => {
    untilLap -= seconds;
    if (untilLap > 0) return;
    untilLap = LAP.every;
    ripples.add({ ...hull, size: LAP.size, seconds: LAP.seconds });
  };

  return {
    splashOars({ x, y }, facing, stroke) {
      if (visualEffects.isReduced) return;
      BOAT_BLADES[facing][stroke].forEach((blade) => ripples.add({ x: x + blade.x, y: y + blade.y, ...DRIP }));
    },
    follow({ position, sprite, facing }, seconds) {
      if (visualEffects.isReduced) return;
      const { x, y } = sprite.body.velocity;
      const speed = Math.hypot(x, y);
      const hull = { x: position.x, y: position.y + RIDER_DROP };
      const isMoving = speed > SLOW;
      const [across, down] = isMoving ? [x / speed, y / speed] : [0, 0];
      const stern = { x: hull.x - across * STERN.side, y: hull.y - 3 - down * STERN.end, across, down };
      time += seconds;
      trail = stepTrail(trail, isMoving ? stern : null, seconds);
      drawTrail();
      bowInk.clear().setDepth(hull.y + 5);
      if (isMoving) drawBow(bowInk, hull, facing, time, Math.min(1, speed / FULL_SPEED));
      else lap(hull, seconds);
      ripples.update(seconds);
    },
  };
};
