import { Weather } from './weatherConfig.js';

const WEATHER_NAMES = Object.freeze({
  [Weather.SUNNY]: 'sol',
  [Weather.PARTLY_CLOUDY]: 'sol entre nuvens',
  [Weather.CLOUDY]: 'céu nublado',
  [Weather.RAIN]: 'chuva',
  [Weather.FOG]: 'neblina',
  [Weather.SNOW]: 'neve',
});
const BLOCK_NAMES = Object.freeze(['no começo da manhã', 'durante o dia', 'à noite']);
const NOTABLE = Object.freeze([Weather.RAIN, Weather.SNOW, Weather.FOG]);
const MAIN_BLOCK = 1;

export const nameWeather = (weather) => WEATHER_NAMES[weather];

const listNotable = (blocks) =>
  blocks
    .map(({ weather }, index) => ({ weather, index }))
    .filter(({ weather, index }) => index !== MAIN_BLOCK && NOTABLE.includes(weather));

export const describeForecast = ({ blocks }) => {
  const { weather: main } = blocks[MAIN_BLOCK];
  const extras = listNotable(blocks).filter(({ weather }) => weather !== main);
  const details = extras.map(({ weather, index }) => `${nameWeather(weather)} ${BLOCK_NAMES[index]}`);
  return [`${nameWeather(main)} ${BLOCK_NAMES[MAIN_BLOCK]}`, ...details].join(', ');
};
