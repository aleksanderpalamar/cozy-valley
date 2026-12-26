import { EffectFrame, TextureKey } from '../assets.js';
import { isBellRung } from '../domain/bell.js';
import { Prop } from '../domain/props.js';
import { LightColor } from '../domain/regionLights.js';
import { SoundCue } from '../domain/soundscape/soundCues.js';
import { TILE_SIZE } from '../domain/terrain.js';
import { Depth } from '../scenes/depth.js';
import { REST_FRAME, TOLL_EVERY_MS, isSwinging, swingFrame } from './bellSwing.js';

const OPEN_TOWER = 'bell-tower-1';
const BELL_DROP = 52;
const BELL_MIDDLE = 14;
const FIRST_TOLLS = 3;
const TOLLS = 1;
const RING_POINTS = 28;
const BRAZIER_LIFT = 28;
const BRAZIER_SPARKS = 10;
const RING = Object.freeze({
  frame: EffectFrame.GLINT,
  tint: LightColor.DEW,
  angle: { start: 0, end: 360, steps: RING_POINTS },
  speed: 62,
  lifespan: 1_900,
  alpha: { start: 0.9, end: 0 },
  scale: { start: 0.7, end: 1.1 },
  emitting: false,
});
const SPARKS = Object.freeze({
  frame: EffectFrame.GLINT,
  tint: LightColor.DEW,
  angle: { min: 240, max: 300 },
  speed: { min: 10, max: 34 },
  lifespan: { min: 900, max: 1_800 },
  alpha: { start: 1, end: 0 },
  emitting: false,
});

export const createBellView = (scene, { map, props, store, soundEvents, visualEffects }) => {
  const place = map.props.find(({ type }) => type === Prop.BELL_TOWER);
  const braziers = map.props.filter(({ type }) => type === Prop.BRAZIER);
  const ring = scene.add.particles(0, 0, TextureKey.PROPS, RING).setDepth(Depth.LIGHT);
  const sparks = scene.add.particles(0, 0, TextureKey.PROPS, SPARKS).setDepth(Depth.LIGHT);
  let bell = null;
  let swing = null;
  let timers = [];

  const hang = () => {
    const tower = props.find(place);
    tower.setFrame(OPEN_TOWER);
    bell = scene.add
      .image(tower.x, tower.y - BELL_DROP, tower.texture.key, `bell-${REST_FRAME}`)
      .setOrigin(0.5, 0)
      .setDepth(tower.depth);
  };

  const strike = () => {
    soundEvents.announce(SoundCue.BELL);
    if (visualEffects.isReduced) return;
    ring.explode(RING_POINTS, bell.x, bell.y + BELL_MIDDLE);
    braziers.forEach(({ column, row }) =>
      sparks.explode(
        BRAZIER_SPARKS,
        (column + 0.5) * TILE_SIZE,
        (row + 1) * TILE_SIZE - BRAZIER_LIFT,
      ),
    );
  };

  const render = () => {
    if (bell === null && isBellRung(store.state)) hang();
    if (bell === null || swing === null) return;
    const elapsedMs = scene.time.now - swing.startedAt;
    bell.setFrame(`bell-${swingFrame(elapsedMs, swing.tolls)}`);
    if (!isSwinging(elapsedMs, swing.tolls)) swing = null;
  };

  return {
    render,
    ring({ isFirst }) {
      render();
      const tolls = isFirst ? FIRST_TOLLS : TOLLS;
      timers.forEach((timer) => timer.remove());
      swing = { startedAt: scene.time.now, tolls };
      strike();
      timers = Array.from({ length: tolls - 1 }, (_, index) =>
        scene.time.delayedCall((index + 1) * TOLL_EVERY_MS, strike),
      );
    },
  };
};
