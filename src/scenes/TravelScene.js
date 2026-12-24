import Phaser from 'phaser';
import { TextureKey } from '../assets.js';
import { Direction } from '../domain/direction.js';
import { Activity } from '../domain/movement.js';
import { ExitId, REGIONS } from '../domain/regions.js';
import { animationKey, registerPlayerAnimations } from '../player/playerAnimations.js';
import { SceneKey } from './sceneKeys.js';

const TRAVEL_MS = 1100;
const FADE_MS = 200;
const WALKER_SCALE = 3;
const WALK_DISTANCE = 60;
const TITLE_OFFSET = 78;
const BACKGROUND = '#234f36';
const TITLE_STYLE = Object.freeze({
  fontFamily: 'ui-monospace, monospace',
  fontStyle: 'bold',
  fontSize: '20px',
  color: '#fff8e2',
  align: 'center',
});

export class TravelScene extends Phaser.Scene {
  constructor() {
    super(SceneKey.TRAVEL);
  }

  create({ regionId, exitId }) {
    const { centerX, centerY } = this.cameras.main;
    const isEastbound = exitId === ExitId.WEST;
    const step = isEastbound ? WALK_DISTANCE : -WALK_DISTANCE;

    this.cameras.main.setBackgroundColor(BACKGROUND).fadeIn(FADE_MS);
    this.createWalker(centerX - step, centerY, isEastbound ? Direction.RIGHT : Direction.LEFT, step);
    this.add
      .text(centerX, centerY + TITLE_OFFSET, REGIONS[regionId].name, TITLE_STYLE)
      .setOrigin(0.5);
    this.time.delayedCall(TRAVEL_MS, () => this.scene.start(regionId, { regionId, exitId }));
  }

  createWalker(x, y, facing, step) {
    registerPlayerAnimations(this.anims);
    const walker = this.add
      .sprite(x, y, TextureKey.PLAYER)
      .setScale(WALKER_SCALE)
      .play(animationKey(Activity.WALKING, facing));
    this.tweens.add({ targets: walker, x: x + step * 2, duration: TRAVEL_MS });
  }
}
