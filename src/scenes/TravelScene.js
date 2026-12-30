import Phaser from 'phaser';
import { TextureKey } from '../assets.js';
import { Activity } from '../domain/movement.js';
import { ARRIVALS, REGIONS } from '../domain/regions.js';
import { isSubmerged } from '../domain/sea/seaPlaces.js';
import { animationKey, registerPlayerAnimations } from '../player/playerAnimations.js';
import { Stroke } from '../player/strokes.js';
import { SceneKey } from './sceneKeys.js';

const TRAVEL_MS = 1100;
const LONG_TRAVEL_MS = 2800;
const FADE_MS = 200;
const WALKER_SCALE = 3;
const WALK_DISTANCE = 60;
const CLIMB_DISTANCE = 26;
const TITLE_OFFSET = 88;
const JOURNEY_OFFSET = 108;
const JOURNEY_MARGIN = 24;
const LAND_PASSAGE = Object.freeze({ background: '#234f36', motion: Activity.WALKING, texture: TextureKey.PLAYER });
const SEA_PASSAGE = Object.freeze({ background: '#1c4f74', motion: Stroke.KICK, texture: TextureKey.SWIMMER });
const TITLE_STYLE = Object.freeze({
  fontFamily: 'ui-monospace, monospace',
  fontStyle: 'bold',
  fontSize: '20px',
  color: '#fff8e2',
  align: 'center',
});
const JOURNEY_STYLE = Object.freeze({ ...TITLE_STYLE, fontSize: '14px', color: '#cfe3b4' });

export class TravelScene extends Phaser.Scene {
  constructor() {
    super(SceneKey.TRAVEL);
  }

  create({ regionId, exitId, journey = '' }) {
    const { centerX, centerY } = this.cameras.main;
    const duration = journey ? LONG_TRAVEL_MS : TRAVEL_MS;

    const passage = isSubmerged(regionId) ? SEA_PASSAGE : LAND_PASSAGE;

    this.cameras.main.setBackgroundColor(passage.background).fadeIn(FADE_MS);
    this.createWalker({ x: centerX, y: centerY }, ARRIVALS[exitId], { ...passage, duration });
    this.add
      .text(centerX, centerY + TITLE_OFFSET, REGIONS[regionId].name, TITLE_STYLE)
      .setOrigin(0.5);
    this.add
      .text(centerX, centerY + JOURNEY_OFFSET, journey, {
        ...JOURNEY_STYLE,
        wordWrap: { width: this.scale.width - 2 * JOURNEY_MARGIN },
      })
      .setOrigin(0.5, 0);
    this.time.delayedCall(duration, () => this.scene.start(regionId, { regionId, exitId }));
  }

  createWalker(center, { x, y, facing }, { duration, motion, texture }) {
    registerPlayerAnimations(this.anims);
    const step = { x: x * WALK_DISTANCE, y: y * CLIMB_DISTANCE };
    const walker = this.add
      .sprite(center.x - step.x, center.y - step.y, texture)
      .setScale(WALKER_SCALE)
      .play(animationKey(motion, facing));
    this.tweens.add({
      targets: walker,
      x: center.x + step.x,
      y: center.y + step.y,
      duration,
    });
  }
}
