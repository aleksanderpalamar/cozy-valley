import { airIn } from '../../domain/climate/atmosphere.js';
import { isOpenAir } from '../../domain/climate/shelter.js';
import { seasonOf } from '../../domain/time/calendar.js';
import { describeSky } from '../../domain/time/sky.js';
import { createSkyParticles } from './skyParticles.js';
import { createSkyVeils } from './skyVeils.js';

const SHELTERED = Object.freeze({ update: () => {} });
const CALM_SHARE = 0.35;

export const createWeatherView = (scene, { regionId, world, store, effects }) => {
  if (!isOpenAir(regionId)) return SHELTERED;
  const veils = createSkyVeils(scene, world);
  const particles = createSkyParticles(scene);

  const renderParticles = (air, isReduced) => {
    const share = isReduced ? CALM_SHARE : 1;
    const calmAir = 1 - Math.min(1, air.rain + air.snow);
    particles.rain.setStrength(air.rain * share);
    particles.splash.setStrength(isReduced ? 0 : air.rain);
    particles.snow.setStrength(air.snow * share);
    particles.drift.show(seasonOf(store.state), isReduced ? 0 : calmAir);
  };

  return {
    update() {
      const { isReduced } = effects;
      const air = airIn(regionId, store.state);
      const daylight = 1 - describeSky(store.state.clock).night;
      veils.render({ air, daylight, seconds: scene.time.now / 1000, isReduced });
      renderParticles(air, isReduced);
    },
  };
};
