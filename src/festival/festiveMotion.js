import { TICKS, isAnimated } from './art/festiveSheet.js';

const TICK_MS = 700;

export const createFestiveMotion = (scene, { landscape, props, visualEffects }) => {
  let shownMap = null;
  let moving = [];
  let tick = 0;

  const collect = () => {
    if (shownMap === landscape.current) return;
    shownMap = landscape.current;
    moving = shownMap.props.filter(isAnimated);
  };

  return {
    update() {
      collect();
      if (moving.length === 0 || visualEffects.isReduced) return;
      const next = Math.floor(scene.time.now / TICK_MS) % TICKS;
      if (next === tick) return;
      tick = next;
      moving.forEach((prop) => props.find(prop)?.setFrame(`${prop.type}-${tick}`));
    },
  };
};
