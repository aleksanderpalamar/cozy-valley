import { weatherOf } from '../domain/climate/climate.js';
import { nameWeather } from '../domain/climate/forecast.js';
import { dateOf, describeDate, nameSeason } from '../domain/time/calendar.js';
import { describeClock, isSameMinute } from '../domain/time/clock.js';
import { namePeriod } from '../domain/time/dayPeriod.js';
import { describeClockSky } from './clockSky.js';
import { createElement } from './elements.js';

const SCENE_LAYERS = Object.freeze([
  'day',
  'glow',
  'night',
  'stars',
  'sun',
  'moon',
  'clouds',
  'hills',
  'dark-hills',
  'fog',
  'rain',
  'snow',
  'frame',
]);

const createScene = () => {
  const scene = createElement('div', 'clock-scene');
  scene.append(...SCENE_LAYERS.map((layer) => createElement('span', `clock-layer clock-${layer}`)));
  return scene;
};

const createSign = () => {
  const season = createElement('span', 'clock-season');
  const name = createElement('span', 'clock-season-name');
  const day = createElement('span', 'clock-date');
  const time = createElement('span', 'clock-time');
  const sign = createElement('div', 'clock-sign');
  season.append(createElement('span', 'clock-season-icon'), name);
  sign.append(season, day, time);
  return { sign, name, day, time };
};

const describeNow = (state) => {
  const { calendar, clock } = state;
  const { year } = dateOf(calendar, clock.day);
  const { time } = describeClock(clock);
  const date = `${describeDate(calendar, clock.day)}, ano ${year}`;
  return `${date}, ${time}, ${namePeriod(clock)}, ${nameWeather(weatherOf(state))}`;
};

const isSame = (shown, { clock, calendar, climate }) =>
  shown !== null &&
  isSameMinute(shown.clock, clock) &&
  shown.calendar === calendar &&
  shown.climate === climate;

export const createClockView = (container) => {
  if (!container) return { render: () => {} };
  const scene = createScene();
  const { sign, name, day, time } = createSign();
  let shown = null;

  container.replaceChildren(scene, sign);

  return {
    render(state) {
      if (isSame(shown, state)) return;
      shown = state;
      const { calendar, clock } = state;
      const { season, seasonDay } = dateOf(calendar, clock.day);
      Object.entries(describeClockSky(state)).forEach(([property, value]) =>
        scene.style.setProperty(`--${property}`, value),
      );
      container.dataset.season = season;
      name.textContent = nameSeason(season);
      day.textContent = `Dia ${seasonDay}`;
      time.textContent = describeClock(clock).time;
      container.setAttribute('aria-label', describeNow(state));
    },
  };
};
