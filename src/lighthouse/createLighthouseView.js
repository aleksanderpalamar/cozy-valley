import { EffectFrame, TextureKey } from '../assets.js';
import { isLit } from '../domain/lighthouse/repairs.js';
import { Prop } from '../domain/props.js';
import { LightColor } from '../domain/regionLights.js';
import { SoundCue } from '../domain/soundscape/soundCues.js';
import { TILE_SIZE } from '../domain/terrain.js';
import { Depth } from '../scenes/depth.js';
import { createBeamView } from './beamView.js';
import { createGalleryGlass } from './galleryGlass.js';
import { frameOf, isStateful } from './lighthouseFrames.js';

const TOWER_LAMP = 98;
const TOWER_GLASS = 88;
const LENS_LIFT = 39;
const SPARK_COUNT = 16;
const OPEN_BEAM = Object.freeze({ reach: 330, strength: 0.6 });
const ROOM_BEAM = Object.freeze({ reach: 104, spread: 2.2, strength: 0.5, dimmest: 0.35 });
const SPARKS = Object.freeze({
  frame: EffectFrame.GLINT,
  tint: LightColor.FIRE,
  speed: { min: 14, max: 46 },
  lifespan: { min: 500, max: 1_300 },
  alpha: { start: 1, end: 0 },
  emitting: false,
});

const middleOf = ({ column, row }, lift) => ({
  x: (column + 2) * TILE_SIZE,
  y: (row + 1) * TILE_SIZE - lift,
});

const placeOf = ({ props }, type) => props.find((prop) => prop.type === type) ?? null;

export const createLighthouseView = (scene, { map, props, store, soundEvents, visualEffects }) => {
  const tower = placeOf(map, Prop.LIGHTHOUSE);
  const lens = placeOf(map, Prop.GREAT_LENS);
  const moving = map.props.filter(isStateful);
  const glass = createGalleryGlass(scene, { map, props });
  const sparks = scene.add.particles(0, 0, TextureKey.PROPS, SPARKS).setDepth(Depth.LIGHT);
  const beams = [
    tower && createBeamView(scene, { ...middleOf(tower, TOWER_LAMP), ...OPEN_BEAM, visualEffects }),
    lens && createBeamView(scene, { ...middleOf(lens, LENS_LIFT), ...ROOM_BEAM, visualEffects }),
  ].filter(Boolean);
  const darkGlass = tower && createDarkGlass(scene, tower, props.find(tower).depth);

  const burst = (type) => {
    const { x, y } = props.find(placeOf(map, type)).getCenter();
    sparks.explode(SPARK_COUNT, x, y);
  };

  const renderFrames = () => {
    const now = visualEffects.isReduced ? 0 : scene.time.now;
    moving.forEach((prop) => props.find(prop).setFrame(frameOf(store.state, prop.type, now)));
  };

  return {
    render() {
      const { state } = store;
      const isShining = isLit(state);
      renderFrames();
      glass.render(state);
      beams.forEach((beam) => beam.render(isShining, state.clock));
      darkGlass?.setVisible(!isShining);
    },
    showRepair(prop) {
      soundEvents.announce(SoundCue.BUILD);
      burst(prop);
    },
    showFirstLight() {
      soundEvents.announce(SoundCue.KINDLE);
      burst(Prop.GREAT_LENS);
    },
  };
};

const createDarkGlass = (scene, tower, depth) => {
  const { x, y } = middleOf(tower, TOWER_GLASS);
  return scene.add.image(x, y, TextureKey.LIGHTHOUSE, 'dark-lantern-0').setOrigin(0.5, 1).setDepth(depth);
};
