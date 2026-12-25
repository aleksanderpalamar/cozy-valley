import { describeClock, isSameMinute } from '../domain/time/clock.js';
import { namePeriod } from '../domain/time/dayPeriod.js';
import { describeSky } from '../domain/time/sky.js';
import { createElement } from './elements.js';

const SCENE_LAYERS = Object.freeze(['day', 'glow', 'night', 'stars', 'sun', 'moon', 'hills', 'dark-hills', 'frame']);
const ARC = Object.freeze({ left: 6, width: 56, horizon: 27, rise: 20 });

const createScene = () => {
  const scene = createElement('div', 'clock-scene');
  scene.append(...SCENE_LAYERS.map((layer) => createElement('span', `clock-layer clock-${layer}`)));
  return scene;
};

const placeOnArc = ({ progress, height }) => ({
  x: Math.round(ARC.left + progress * ARC.width),
  y: Math.round(ARC.horizon - height * ARC.rise),
});

export const createClockView = (container) => {
  if (!container) return { render: () => {} };
  const scene = createScene();
  const day = createElement('span', 'clock-date');
  const time = createElement('span', 'clock-time');
  const sign = createElement('p', 'clock-sign');
  let shown = null;

  sign.append(day, time);
  container.replaceChildren(scene, sign);

  const showStar = (name, star) => {
    scene.style.setProperty(`--${name}`, star ? '1' : '0');
    if (!star) return;
    const { x, y } = placeOnArc(star);
    scene.style.setProperty(`--${name}-x`, String(x));
    scene.style.setProperty(`--${name}-y`, String(y));
  };

  return {
    render(clock) {
      if (shown && isSameMinute(shown, clock)) return;
      shown = clock;
      const now = describeClock(clock);
      const { sun, moon, night, glow } = describeSky(clock);
      showStar('sun', sun);
      showStar('moon', moon);
      scene.style.setProperty('--night', night.toFixed(3));
      scene.style.setProperty('--glow', glow.toFixed(3));
      day.textContent = `Dia ${now.day}`;
      time.textContent = now.time;
      container.setAttribute('aria-label', `Dia ${now.day}, ${now.time}, ${namePeriod(clock)}`);
    },
  };
};
