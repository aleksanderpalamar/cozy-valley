import { readAir } from '../domain/climate/atmosphere.js';
import { describeSky } from '../domain/time/sky.js';

const ARC = Object.freeze({ left: 6, width: 56, horizon: 27, rise: 20 });

const placeOnArc = ({ progress, height }) => ({
  x: Math.round(ARC.left + progress * ARC.width),
  y: Math.round(ARC.horizon - height * ARC.rise),
});

const describeStar = (name, star) => {
  if (!star) return { [name]: '0' };
  const { x, y } = placeOnArc(star);
  return { [name]: '1', [`${name}-x`]: String(x), [`${name}-y`]: String(y) };
};

export const describeClockSky = ({ clock, climate }) => {
  const { sun, moon, night, glow } = describeSky(clock);
  const { cover, rain, snow, fog } = readAir(climate, clock);
  return {
    ...describeStar('sun', sun),
    ...describeStar('moon', moon),
    night: night.toFixed(3),
    glow: glow.toFixed(3),
    cover: cover.toFixed(3),
    rain: rain.toFixed(3),
    snow: snow.toFixed(3),
    fog: fog.toFixed(3),
  };
};
