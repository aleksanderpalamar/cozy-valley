import Phaser from 'phaser';
import { EffectFrame, TextureKey } from '../assets.js';
import { FEET_CENTER_OFFSET_Y, tilesUnderFeet, toLocation, toPixels } from '../domain/location.js';
import { Activity, resolveMotion } from '../domain/movement.js';
import { resolveTarget } from '../domain/targeting.js';
import { TILE_SIZE } from '../domain/terrain.js';
import { PERSON_FRAME } from '../people/poses.js';
import { Depth } from '../scenes/depth.js';
import { GESTURE_MS } from './gestures.js';
import { animationKey, registerPlayerAnimations } from './playerAnimations.js';

const FEET = Object.freeze({ width: 10, height: 6, offsetX: 9 });
const FEET_OFFSET_Y = (PERSON_FRAME.height - FEET.height) / 2 + FEET_CENTER_OFFSET_Y;
const SHADOW_ALPHA = 0.8;
const REVEALING_ALPHA = 0.45;

const createSprite = (scene, arrival) => {
  const { x, y } = toPixels(arrival);
  const sprite = scene.physics.add.sprite(x, y, TextureKey.PLAYER);

  sprite.body.setSize(FEET.width, FEET.height, false);
  sprite.body.setOffset(FEET.offsetX, FEET_OFFSET_Y);
  sprite.setCollideWorldBounds(true);
  return sprite;
};

export class Player {
  constructor(scene, arrival, input) {
    registerPlayerAnimations(scene.anims);
    this.input = input;
    this.facing = arrival.facing;
    this.isWalking = false;
    this.gesture = null;
    this.gestureTimer = null;
    this.clock = scene.time;
    this.shadow = scene.add
      .image(0, 0, TextureKey.PROPS, EffectFrame.SHADOW)
      .setAlpha(SHADOW_ALPHA)
      .setDepth(Depth.GROUND_DECORATION);
    this.sprite = createSprite(scene, arrival);
    this.followSprite(scene.events);
  }

  update() {
    const pace = this.input.readPace();
    const { velocity, facing, activity } = resolveMotion(
      this.input.readIntent(),
      this.facing,
      pace,
    );

    this.facing = facing;
    this.isWalking = activity === Activity.WALKING;
    this.sprite.setVelocity(velocity.x, velocity.y);
    if (this.isWalking) this.gesture = null;
    this.sprite.play(animationKey(this.gesture ?? activity, facing), true);
    this.sprite.anims.timeScale = this.isWalking ? pace : 1;
  }

  perform(gesture) {
    this.gestureTimer?.remove();
    this.gesture = gesture;
    const duration = GESTURE_MS[gesture] ?? null;
    this.gestureTimer =
      duration === null ? null : this.clock.delayedCall(duration, () => this.relax());
  }

  relax() {
    this.gesture = null;
  }

  face(direction) {
    this.facing = direction;
  }

  moveTo(place) {
    const { x, y } = toPixels(place);
    this.sprite.body.reset(x, y);
    this.face(place.facing);
  }

  setVisible(isVisible) {
    this.sprite.setVisible(isVisible);
    this.shadow.setVisible(isVisible);
  }

  revealBehind(isRevealing) {
    this.sprite.setAlpha(isRevealing ? REVEALING_ALPHA : 1);
  }

  get position() {
    return this.sprite.body.center;
  }

  get location() {
    return toLocation(this.sprite, this.facing);
  }

  get tile() {
    const { x, y } = this.position;
    return { column: Math.floor(x / TILE_SIZE), row: Math.floor(y / TILE_SIZE) };
  }

  get tiles() {
    return tilesUnderFeet(this.location);
  }

  get target() {
    return resolveTarget(this.position, this.facing);
  }

  followSprite(events) {
    const { POST_UPDATE, SHUTDOWN } = Phaser.Scenes.Events;

    events.on(POST_UPDATE, this.syncDepth, this);
    events.once(SHUTDOWN, () => events.off(POST_UPDATE, this.syncDepth, this));
  }

  syncDepth() {
    const { x, y, height } = this.sprite;
    const feet = y + height / 2;

    this.sprite.setDepth(feet);
    this.shadow.setPosition(x, feet - 1);
  }
}
