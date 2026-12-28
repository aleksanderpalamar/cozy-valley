import { isSameMinute } from '../domain/time/clock.js';
import { createIndoorDaylight } from './indoorDaylight.js';
import { createOutdoorDaylight } from './outdoorDaylight.js';

const SUNLESS = Object.freeze({ render: () => {}, setShown: () => {} });

const createLight = (scene, context) => {
  if (context.isDark) return SUNLESS;
  return context.interior
    ? createIndoorDaylight(scene, context)
    : createOutdoorDaylight(scene, context);
};

export const createDaylight = (scene, context) => {
  const { store, landscape } = context;
  const light = createLight(scene, context);
  let shown = null;

  const isCurrent = ({ clock, quests }) =>
    shown !== null &&
    isSameMinute(shown.clock, clock) &&
    shown.quests === quests &&
    shown.map === landscape.current;

  return {
    setShown(isShown) {
      light.setShown(isShown);
      shown = null;
    },
    update() {
      const { clock, quests } = store.state;
      if (isCurrent({ clock, quests })) return;
      shown = { clock, quests, map: landscape.current };
      light.render(clock);
    },
  };
};
