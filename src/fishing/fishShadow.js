import { FISH } from '../domain/fish.js';

const INK = 0x14324f;
const TAIL = 4;
const ESCAPE = Object.freeze({ seconds: 0.7, distance: 46 });

const drawFish = (ink, { x, y, alpha, isLeft }, half, time) => {
  const ahead = isLeft ? -1 : 1;
  const wag = Math.round(Math.sin(time / 90));
  ink.fillStyle(INK, alpha);
  for (let along = -half; along <= half; along += 1) {
    const thick = Math.max(1, Math.round((half / 2) * Math.sqrt(1 - (along / (half + 0.5)) ** 2)));
    ink.fillRect(Math.round(x) + along * ahead, Math.round(y - thick / 2), 1, thick);
  }
  for (let along = 1; along <= TAIL; along += 1) {
    ink.fillRect(Math.round(x) - (half + along) * ahead, Math.round(y - along / 2) + wag, 1, along);
  }
};

export const createFishShadow = (scene, depth) => {
  const ink = scene.add.graphics().setDepth(depth);
  let shown = null;
  let escapedFor = null;

  const sizeOf = (fishId) => 4 + Math.min(5, FISH[fishId].hits);

  const flee = (seconds) => {
    escapedFor += seconds;
    const share = escapedFor / ESCAPE.seconds;
    ink.clear();
    if (share >= 1) {
      shown = null;
      escapedFor = null;
      return;
    }
    const { place, half } = shown;
    const ahead = place.isLeft ? -1 : 1;
    drawFish(ink, { ...place, x: place.x + ahead * ESCAPE.distance * share, alpha: place.alpha * (1 - share) }, half, scene.time.now);
  };

  return {
    show(place, fishId) {
      escapedFor = null;
      ink.clear();
      shown = place === null ? null : { place, half: sizeOf(fishId) };
      if (shown !== null) drawFish(ink, place, shown.half, scene.time.now);
    },
    hide() {
      shown = null;
      ink.clear();
    },
    escape() {
      if (shown !== null) escapedFor = 0;
    },
    update(seconds) {
      if (escapedFor !== null) flee(seconds);
    },
  };
};
