import Phaser from 'phaser';
import { EffectFrame, TextureKey, WeatherFrame } from '../assets.js';
import { readAir } from '../domain/climate/atmosphere.js';
import { cozinessOf } from '../domain/climate/coziness.js';
import { findIndoorLights } from '../domain/nightLights.js';
import { Prop } from '../domain/props.js';
import { TILE_SIZE, Terrain } from '../domain/terrain.js';
import { seasonOf } from '../domain/time/calendar.js';
import { resolveDaylight } from '../domain/time/daylight.js';
import { describeSky } from '../domain/time/sky.js';
import { createLastRead } from '../world/lastRead.js';
import { Depth } from './depth.js';

const GLOW_RADIUS = 64;
const HEARTH_ALPHA = 0.2;
const NIGHT_PANE = 'window-night';
const NIGHT_DIMMING = 0.7;
const PANE_STRENGTH = 1.6;

const createHearth = (scene, { x, y, radius, color }) =>
  scene.add
    .image(x, y, TextureKey.PROPS, EffectFrame.GLOW)
    .setScale(radius / GLOW_RADIUS)
    .setTint(color)
    .setBlendMode(Phaser.BlendModes.ADD)
    .setDepth(Depth.LIGHT);

const createRoomMask = (scene, { terrain }) => {
  const shape = scene.make.graphics({}, false).fillStyle(0xffffff);
  terrain.forEach((tiles, row) =>
    tiles.forEach((tile, column) => {
      if (tile === Terrain.VOID) return;
      shape.fillRect(column * TILE_SIZE, row * TILE_SIZE, TILE_SIZE, TILE_SIZE);
    }),
  );
  scene.events.once(Phaser.Scenes.Events.SHUTDOWN, () => shape.destroy());
  return shape.createGeometryMask();
};

const createPane = (scene, { x, y, depth }, textureKey, frame) =>
  scene.add.image(x, y, textureKey, frame).setOrigin(0.5, 1).setDepth(depth);

const createPanes = (scene, frame) => ({
  night: createPane(scene, frame, TextureKey.PROPS, NIGHT_PANE),
  rain: createPane(scene, frame, TextureKey.WEATHER, WeatherFrame.RAINY_WINDOW),
  snow: createPane(scene, frame, TextureKey.WEATHER, WeatherFrame.SNOWY_WINDOW),
});

const paintPanes = ({ night, rain, snow }, darkness, air) => {
  const daylight = 1 - darkness * NIGHT_DIMMING;
  night.setAlpha(darkness);
  rain.setAlpha(Math.min(1, air.rain * PANE_STRENGTH) * daylight);
  snow.setAlpha(Math.min(1, air.snow * PANE_STRENGTH) * daylight);
};

export const createIndoorDaylight = (scene, { map, landscape, props, store }) => {
  const room = createRoomMask(scene, map);
  let hearths = [];
  let isShown = true;
  const relight = createLastRead((current) => {
    hearths.forEach((hearth) => hearth.destroy());
    hearths = findIndoorLights(current).map((light) => createHearth(scene, light).setMask(room).setVisible(isShown));
  });
  const panes = map.props
    .filter(({ type }) => type === Prop.WINDOW)
    .map((prop) => createPanes(scene, props.find(prop)));

  return {
    setShown(next) {
      isShown = next;
      hearths.forEach((hearth) => hearth.setVisible(next));
    },
    render(clock) {
      relight(landscape.current);
      const { lamps } = resolveDaylight(clock);
      const { night } = describeSky(clock);
      const air = readAir(store.state.climate, clock);
      const warmth = Math.max(lamps, cozinessOf(air, seasonOf(store.state)));
      hearths.forEach((hearth) => hearth.setAlpha(warmth * HEARTH_ALPHA));
      panes.forEach((pane) => paintPanes(pane, night, air));
    },
  };
};
