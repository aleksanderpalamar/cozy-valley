import { atTime } from './timeConfig.js';

export const DayPeriod = Object.freeze({
  DAWN: 'dawn',
  MORNING: 'morning',
  AFTERNOON: 'afternoon',
  DUSK: 'dusk',
  NIGHT: 'night',
  LATE_NIGHT: 'late-night',
});

const PERIODS = Object.freeze([
  Object.freeze({ period: DayPeriod.LATE_NIGHT, name: 'madrugada', startsAt: atTime(0) }),
  Object.freeze({ period: DayPeriod.DAWN, name: 'amanhecer', startsAt: atTime(5) }),
  Object.freeze({ period: DayPeriod.MORNING, name: 'manhã', startsAt: atTime(7) }),
  Object.freeze({ period: DayPeriod.AFTERNOON, name: 'tarde', startsAt: atTime(12) }),
  Object.freeze({ period: DayPeriod.DUSK, name: 'entardecer', startsAt: atTime(17) }),
  Object.freeze({ period: DayPeriod.NIGHT, name: 'noite', startsAt: atTime(19, 30) }),
]);

const findPeriod = ({ minutes }) => PERIODS.findLast(({ startsAt }) => minutes >= startsAt);

export const periodOf = (clock) => findPeriod(clock).period;

export const namePeriod = (clock) => findPeriod(clock).name;

export const isNightAt = (clock) =>
  [DayPeriod.NIGHT, DayPeriod.LATE_NIGHT].includes(periodOf(clock));
