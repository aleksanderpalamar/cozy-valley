import { TextureKey } from '../assets.js';
import { readAir } from '../domain/climate/atmosphere.js';
import { Prop } from '../domain/props.js';
import { describeSky } from '../domain/time/sky.js';

const NIGHT_GLASS = 'gallery-glass-1';
const CLOUDY_GLASS = 'gallery-glass-2';

export const createGalleryGlass = (scene, { map, props }) => {
  const overlay = (pane, frame) =>
    scene.add.image(pane.x, pane.y, TextureKey.LIGHTHOUSE, frame).setOrigin(0.5, 1).setDepth(pane.depth);
  const panes = map.props
    .filter(({ type }) => type === Prop.GALLERY_GLASS)
    .map((prop) => props.find(prop))
    .map((pane) => ({ cloudy: overlay(pane, CLOUDY_GLASS), night: overlay(pane, NIGHT_GLASS) }));

  return {
    render({ climate, clock }) {
      if (panes.length === 0) return;
      const { night } = describeSky(clock);
      const { rain, snow, fog } = readAir(climate, clock);
      const cover = Math.min(1, Math.max(rain, snow, fog) * 1.5);
      panes.forEach((pane) => {
        pane.cloudy.setAlpha(cover);
        pane.night.setAlpha(night);
      });
    },
  };
};
