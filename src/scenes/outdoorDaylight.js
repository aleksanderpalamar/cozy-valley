import { airIn } from '../domain/climate/atmosphere.js';
import { shadeTint } from '../domain/climate/skyTint.js';
import { findOutdoorLights } from '../domain/nightLights.js';
import { resolveLights } from '../domain/regionLights.js';
import { seasonOf } from '../domain/time/calendar.js';
import { resolveDaylight } from '../domain/time/daylight.js';
import { createDaylightView } from './daylightView.js';

export const createOutdoorDaylight = (scene, { regionId, map, world, landscape, store }) => {
  const view = createDaylightView(scene, world);

  let isShown = true;

  const listLights = (daylight) => [
    ...findOutdoorLights(landscape.current).map(({ source, ...light }) => ({
      ...light,
      strength: daylight[source],
    })),
    ...resolveLights(map, store.state).map((light) => ({ ...light, strength: daylight.lamps })),
  ];

  return {
    setShown(next) {
      isShown = next;
      view.setShown(next);
    },
    render(clock) {
      if (!isShown) return;
      const daylight = resolveDaylight(clock);
      const { cover } = airIn(regionId, store.state);
      const tint = shadeTint(daylight.tint, { cover, season: seasonOf(store.state) });
      view.render(tint, listLights(daylight));
    },
  };
};
