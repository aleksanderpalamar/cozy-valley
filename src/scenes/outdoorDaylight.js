import { findOutdoorLights } from '../domain/nightLights.js';
import { resolveLights } from '../domain/regionLights.js';
import { resolveDaylight } from '../domain/time/daylight.js';
import { createDaylightView } from './daylightView.js';

export const createOutdoorDaylight = (scene, { map, world, landscape, store }) => {
  const view = createDaylightView(scene, world);

  const listLights = (daylight) => [
    ...findOutdoorLights(landscape.current).map(({ source, ...light }) => ({
      ...light,
      strength: daylight[source],
    })),
    ...resolveLights(map, store.state).map((light) => ({ ...light, strength: daylight.lamps })),
  ];

  return {
    render(clock) {
      const daylight = resolveDaylight(clock);
      view.render(daylight.tint, listLights(daylight));
    },
  };
};
