import Phaser from 'phaser';
import { TextureKey } from '../assets.js';
import { resolveDaylight } from '../domain/time/daylight.js';
import { Depth } from '../scenes/depth.js';

const TURN_MS = 14_000;
const TILT = 0.42;
const BEAM_LENGTH = 256;
const RESTING_ANGLE = 0.5;
const SIDES = Object.freeze([0, Math.PI]);

export const createBeamView = (scene, { x, y, reach, spread = 1, dimmest = 0, strength, visualEffects }) => {
  const beams = SIDES.map(() =>
    scene.add
      .image(0, 0, TextureKey.LIGHT_BEAM)
      .setOrigin(0, 0.5)
      .setScale(reach / BEAM_LENGTH, (reach / BEAM_LENGTH) * spread)
      .setBlendMode(Phaser.BlendModes.ADD),
  );
  const lantern = scene.add.container(x, y, beams).setScale(1, TILT).setDepth(Depth.LIGHT).setVisible(false);

  return {
    render(isLit, clock) {
      const glow = isLit ? Math.max(dimmest, resolveDaylight(clock).lamps) : 0;
      lantern.setVisible(glow > 0);
      if (glow === 0) return;
      const turn = visualEffects.isReduced ? RESTING_ANGLE : (scene.time.now / TURN_MS) * 2 * Math.PI;
      beams.forEach((beam, index) => beam.setRotation(turn + SIDES[index]));
      lantern.setAlpha(glow * strength);
    },
  };
};
