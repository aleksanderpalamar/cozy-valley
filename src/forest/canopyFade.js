import { indexCrowns, listHiding } from '../domain/forest/crowns.js';

const SEE_THROUGH = 0.38;
const EASE_MS = 140;
const SETTLED = 0.01;
const NOTHING_TO_FADE = Object.freeze({ update: () => {} });

export const createCanopyFade = ({ map, props }) => {
  const crowns = indexCrowns(map);
  if (crowns.size === 0) return NOTHING_TO_FADE;
  const fading = new Set();

  const ease = (sprite, target, share) => {
    const next = sprite.alpha + (target - sprite.alpha) * share;
    const isSettled = Math.abs(target - next) < SETTLED;
    sprite.setAlpha(isSettled ? target : next);
    if (isSettled && target === 1) fading.delete(sprite);
  };

  return {
    update(feet, frameMs) {
      const hiding = new Set(listHiding(crowns, feet).map(props.find).filter((sprite) => sprite !== null));
      hiding.forEach((sprite) => fading.add(sprite));
      const share = Math.min(1, frameMs / EASE_MS);
      fading.forEach((sprite) => ease(sprite, hiding.has(sprite) ? SEE_THROUGH : 1, share));
    },
  };
};
