import { AirLevel, readAir } from '../domain/sea/air.js';
import { returnToSupport } from '../domain/sea/voyage.js';
import { SoundCue } from '../domain/soundscape/soundCues.js';
import { describeAirWarning, describeSafeReturn } from './seaMessages.js';

const WARNING_MS = 4200;

export const createAirWatch = (scene, { store, announcer, soundEvents, depart }) => {
  let level = readAir(store.state)?.level ?? null;

  const comeUp = () => {
    const voyage = returnToSupport(store.state);
    soundEvents.announce(SoundCue.SURFACE);
    depart(voyage, describeSafeReturn(voyage.trip.regionId));
  };

  const warn = (air) => {
    const warning = describeAirWarning(air);
    if (warning === null) return;
    announcer.announce(warning, WARNING_MS);
    soundEvents.announce(SoundCue.LOW_AIR);
  };

  return {
    update() {
      const air = readAir(store.state);
      if (air === null) return;
      if (air.level === AirLevel.NONE) {
        comeUp();
        return;
      }
      if (air.level === level) return;
      level = air.level;
      warn(air);
    },
  };
};
