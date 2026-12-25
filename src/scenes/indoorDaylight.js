import Phaser from 'phaser';
import { EffectFrame, TextureKey } from '../assets.js';
import { findIndoorLights } from '../domain/nightLights.js';
import { Prop } from '../domain/props.js';
import { TILE_SIZE, Terrain } from '../domain/terrain.js';
import { resolveDaylight } from '../domain/time/daylight.js';
import { describeSky } from '../domain/time/sky.js';
import { Depth } from './depth.js';

const GLOW_RADIUS = 64;
const HEARTH_ALPHA = 0.2;
const NIGHT_PANE = 'window-night';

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

const createNightPane = (scene, { x, y, depth }) =>
  scene.add.image(x, y, TextureKey.PROPS, NIGHT_PANE).setOrigin(0.5, 1).setDepth(depth);

export const createIndoorDaylight = (scene, { map, props }) => {
  const room = createRoomMask(scene, map);
  const hearths = findIndoorLights(map).map((light) => createHearth(scene, light).setMask(room));
  const panes = map.props
    .filter(({ type }) => type === Prop.WINDOW)
    .map((prop) => createNightPane(scene, props.find(prop)));

  return {
    render(clock) {
      const { lamps } = resolveDaylight(clock);
      const { night } = describeSky(clock);
      hearths.forEach((hearth) => hearth.setAlpha(lamps * HEARTH_ALPHA));
      panes.forEach((pane) => pane.setAlpha(night));
    },
  };
};
