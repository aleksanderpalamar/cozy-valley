import Phaser from 'phaser';
import { EffectFrame, TextureKey } from '../assets.js';
import { forecastRest } from '../domain/rest.js';
import { describeDate } from '../domain/time/calendar.js';
import { advanceClock, describeClock, timeBetween } from '../domain/time/clock.js';
import { SLEEP_FRAME } from '../people/restPoses.js';
import { FADE_MS } from './regionCamera.js';
import { SceneKey } from './sceneKeys.js';

const NAP_MS = 1800;
const NIGHT_MS = 2800;
const BACKGROUND = '#2b2740';
const LOW_SCREEN = 520;
const BED = Object.freeze({ frame: 'bed-0', offsetY: 3 });
const BREATHING = Object.freeze({ key: 'player-asleep', frameRate: 1.6 });
const STARS = Object.freeze({ count: 18, glow: 0.8, twinkleMs: 700 });
const SNORES = Object.freeze({ count: 3, delayMs: 600, rise: 26, drift: 12 });
const TEXT_STYLE = Object.freeze({
  fontFamily: 'ui-monospace, monospace',
  fontStyle: 'bold',
  fontSize: '18px',
  color: '#fff8e2',
  align: 'center',
});
const SMALL_STYLE = Object.freeze({ ...TEXT_STYLE, fontSize: '14px', color: '#cfe3b4' });

export class RestScene extends Phaser.Scene {
  constructor({ store, hud }) {
    super(SceneKey.REST);
    this.store = store;
    this.hud = hud;
  }

  nameDate(clock) {
    const { calendar } = this.store.state;
    return `${describeDate(calendar, clock.day)} · ${describeClock(clock).time}`;
  }

  create({ regionId, rest }) {
    const { centerX, height } = this.cameras.main;
    const scale = height < LOW_SCREEN ? 2 : 4;
    const bed = { x: centerX, y: height * 0.4, scale };

    this.cameras.main.setBackgroundColor(BACKGROUND).fadeIn(FADE_MS);
    this.hud.showResting(true);
    this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => this.hud.showResting(false));
    this.createStars();
    this.createSleeper(bed);
    this.createSnores(bed);
    this.showPassing(centerX, bed.y + (SLEEP_FRAME.height / 2) * scale, rest);
    this.time.delayedCall(rest.minutes === null ? NIGHT_MS : NAP_MS, () =>
      this.scene.start(regionId, { regionId, rest }),
    );
  }

  createStars() {
    const { width, height } = this.cameras.main;
    for (let index = 0; index < STARS.count; index += 1) {
      const star = this.add
        .image(Math.random() * width, Math.random() * height, TextureKey.PROPS, EffectFrame.GLINT)
        .setScale(2)
        .setAlpha(0);
      this.tweens.add({
        targets: star,
        alpha: STARS.glow,
        delay: Math.random() * STARS.twinkleMs,
        duration: STARS.twinkleMs,
        yoyo: true,
        repeat: -1,
      });
    }
  }

  createSleeper({ x, y, scale }) {
    const { key, frameRate } = BREATHING;
    if (!this.anims.exists(key)) {
      const frames = this.anims.generateFrameNumbers(TextureKey.REST);
      this.anims.create({ key, frames, frameRate, repeat: -1 });
    }
    this.add.image(x, y + BED.offsetY * scale, TextureKey.PROPS, BED.frame).setScale(scale);
    this.add.sprite(x, y, TextureKey.REST).setScale(scale).play(key);
  }

  createSnores({ x, y, scale }) {
    const start = { x: x + 12 * scale, y: y - 14 * scale };
    for (let index = 0; index < SNORES.count; index += 1) {
      const snore = this.add.text(start.x, start.y, 'z', TEXT_STYLE).setAlpha(0);
      this.tweens.add({
        targets: snore,
        x: start.x + SNORES.drift * scale,
        y: start.y - SNORES.rise * scale,
        alpha: { from: 1, to: 0 },
        delay: index * SNORES.delayMs,
        duration: SNORES.count * SNORES.delayMs,
        repeat: -1,
      });
    }
  }

  showPassing(x, y, { minutes, wakesAt }) {
    const { clock, stamina } = this.store.state;
    const length = timeBetween(clock, wakesAt);
    const forecast = forecastRest(this.store.state, wakesAt);
    const time = this.add.text(x, y + 14, '', TEXT_STYLE).setOrigin(0.5, 0);
    const energy = this.add.text(x, y + 40, '', SMALL_STYLE).setOrigin(0.5, 0);
    const show = (progress) => {
      const now = progress === 1 ? wakesAt : advanceClock(clock, length * progress);
      time.setText(this.nameDate(now));
      energy.setText(`Energia ${Math.round(stamina + forecast.gained * progress)}`);
    };
    show(0);
    this.tweens.addCounter({
      from: 0,
      to: 1,
      delay: FADE_MS,
      duration: (minutes === null ? NIGHT_MS : NAP_MS) - 2 * FADE_MS,
      ease: 'Sine.easeInOut',
      onUpdate: (tween) => show(tween.getValue()),
    });
  }
}
