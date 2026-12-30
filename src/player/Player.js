import Phaser from 'phaser';
import { EffectFrame, TextureKey } from '../assets.js';
import { Direction } from '../domain/direction.js';
import { FEET_CENTER_OFFSET_Y, tilesUnderFeet, toLocation, toPixels } from '../domain/location.js';
import { Activity, resolveMotion } from '../domain/movement.js';
import { Gait } from '../domain/sea/gait.js';
import { glide } from '../domain/sea/glide.js';
import { resolveTarget } from '../domain/targeting.js';
import { TILE_SIZE } from '../domain/terrain.js';
import { Depth } from '../scenes/depth.js';
import { GAITS } from './gaits.js';
import { GESTURE_MS } from './gestures.js';
import { animationKey, registerPlayerAnimations } from './playerAnimations.js';
import { standingDepth } from './standingDepth.js';

const feetOffsetY = ({ displayOriginY }, { height }) => displayOriginY + FEET_CENTER_OFFSET_Y - height / 2;
const SIDEWAYS = Object.freeze([Direction.LEFT, Direction.RIGHT]);
const REVEALING_ALPHA = 0.45;

const createSprite = (scene, arrival, { texture, feet, drop }) => {
  const { x, y } = toPixels(arrival);
  const sprite = scene.physics.add.sprite(x, y, texture);

  sprite.setDisplayOrigin(sprite.width / 2, sprite.height / 2 - drop);
  sprite.body.setSize(feet.width, feet.height, false);
  sprite.body.setOffset(feet.offsetX, feetOffsetY(sprite, feet));
  sprite.setCollideWorldBounds(true);
  return sprite;
};

export class Player {
  constructor(scene, arrival, input, gait = Gait.WALK) {
    registerPlayerAnimations(scene.anims);
    this.input = input;
    this.gait = GAITS[gait];
    this.facing = arrival.facing;
    this.isWalking = false;
    this.gesture = null;
    this.gestureTimer = null;
    this.clock = scene.time;
    this.shadow = scene.add
      .image(0, 0, TextureKey.PROPS, EffectFrame.SHADOW)
      .setAlpha(this.gait.shadow?.alpha ?? 0)
      .setDepth(Depth.GROUND_DECORATION);
    this.sprite = createSprite(scene, arrival, this.gait);
    this.followSprite(scene.events);
  }

  steer(wanted, seconds) {
    const { handling, speed } = this.gait;
    const aim = { x: wanted.x * speed, y: wanted.y * speed };
    return handling === null ? aim : glide(this.sprite.body.velocity, aim, handling, seconds);
  }

  update(elapsedMs = 0) {
    const pace = this.input.readPace();
    const { velocity, facing, activity } = resolveMotion(
      this.input.readIntent(),
      this.facing,
      pace,
    );

    this.facing = facing;
    this.isWalking = activity === Activity.WALKING;
    const { x, y } = this.steer(velocity, elapsedMs / 1000);
    this.sprite.setVelocity(x, y);
    if (this.isWalking) this.gesture = null;
    this.sprite.play(animationKey(this.gesture ?? this.gait.motions[activity], facing), true);
    this.sprite.anims.timeScale = this.isWalking ? pace : 1;
  }

  perform(gesture) {
    if (!this.gait.hasGestures) return;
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

  get isAfloat() {
    return this.gait.isAfloat;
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
    const { shadow, waterline } = this.gait;
    const ground = y + (waterline ?? height / 2);
    const isLyingAcross = this.isWalking && SIDEWAYS.includes(this.facing);

    this.sprite.setDepth(standingDepth(this.sprite, waterline));
    if (shadow === null) return;
    this.shadow.setPosition(x, ground - 1 + shadow.drop).setScale(isLyingAcross ? shadow.stretch : 1, 1);
  }
}
